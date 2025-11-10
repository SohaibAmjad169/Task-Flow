import { Server } from 'socket.io';
import http from 'http';
import { JwtFactory } from '../factories/jwtFactory';
import { TaskModel } from '../models/Task';
import { logger } from '../utils/logger';

let io: Server | null = null;

export function initSocket(server: http.Server) {
  if (io) return io;
  io = new Server(server, { cors: { origin: '*' } });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Auth error'));
      const payload = JwtFactory.verify<{ userId: string; email: string }>(token);
      (socket as any).user = payload;
      next();
    } catch (err) {
      next(new Error('Auth error'));
    }
  });

  io.on('connection', (socket) => {
    const user = (socket as any).user;
    logger.info('socket connected', user?.userId);
    socket.join(`user:${user.userId}`);

    socket.on('join:task', async ({ taskId }: { taskId: string }) => {
      try {
        socket.join(`task:${taskId}`);
        const task = await TaskModel.findById(taskId).lean();
        if (task) socket.emit('task:timers:update', { taskId, totalElapsed: task.totalElapsed, activeTimers: task.activeTimers });
      } catch (err) {
        logger.error('join:task failed', err);
      }
    });

    socket.on('leave:task', ({ taskId }: { taskId: string }) => {
      socket.leave(`task:${taskId}`);
    });

    socket.on('disconnect', () => {
      logger.info('socket disconnected', user?.userId);
    });
  });

  return io;
}

export const socketManager = {
  io: () => {
    if (!io) throw new Error('Socket IO not initialized');
    return io;
  },
  emitToUser: (userId: string, event: string, payload: any) => {
    if (!io) return;
    io.to(`user:${userId}`).emit(event, payload);
  },
  emitToTask: (taskId: string, event: string, payload: any) => {
    if (!io) return;
    io.to(`task:${taskId}`).emit(event, payload);
  }
};
