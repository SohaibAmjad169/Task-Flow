import { Request, Response, NextFunction } from 'express';
import { TaskService } from '../services/taskService';
import { STATUS } from '../constants/statusCodes';
import { socketManager } from '../sockets/socketManager';

export const TaskController = {
  list: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const tasks = await TaskService.listForUser(userId);
      res.status(STATUS.OK).json({ tasks });
    } catch (err) {
      next(err);
    }
  },

  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const { 
        title, 
        description, 
        members, 
        priority, 
        status, 
        progress, 
        startDate, 
        dueDate, 
        assignee, 
        team 
      } = req.body;
      const arr = Array.isArray(members) ? members : [];
      const normalized = Array.from(new Set([...arr, userId]));
      const task = await TaskService.createTask(
        title, 
        description, 
        normalized, 
        priority, 
        status, 
        progress, 
        startDate, 
        dueDate, 
        assignee, 
        team
      );
      normalized.forEach(m => socketManager.emitToUser(m, 'task:created', task));
      res.status(STATUS.CREATED).json({ task });
    } catch (err) {
      next(err);
    }
  },

  get: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await TaskService.getTask(req.params.id);
      res.status(STATUS.OK).json({ task });
    } catch (err) {
      next(err);
    }
  },

  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const updated = await TaskService.updateTask(req.params.id, userId, req.body);
      if (updated) {
        (updated.members || []).forEach((m: any) => socketManager.emitToUser(m.toString(), 'task:updated', updated));
      }
      res.status(STATUS.OK).json({ task: updated });
    } catch (err) {
      next(err);
    }
  },

  startTimer: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const updated = await TaskService.startTimer(req.params.id, userId);
      
      // Emit to task room
      socketManager.emitToTask((updated._id as any).toString(), 'task:timers:update', {
        taskId: (updated._id as any).toString(),
        totalElapsed: updated.totalElapsed,
        activeTimers: updated.activeTimers
      });
      
      // Also emit to all task members to ensure they get the update
      (updated.members || []).forEach((m: any) => {
        socketManager.emitToUser(m.toString(), 'task:timers:update', {
          taskId: (updated._id as any).toString(),
          totalElapsed: updated.totalElapsed,
          activeTimers: updated.activeTimers
        });
      });
      
      res.status(STATUS.OK).json({ task: updated });
    } catch (err) {
      next(err);
    }
  },

  stopTimer: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const updated = await TaskService.stopTimer(req.params.id, userId);
      
      // Emit to task room
      socketManager.emitToTask((updated._id as any).toString(), 'task:timers:update', {
        taskId: (updated._id as any).toString(),
        totalElapsed: updated.totalElapsed,
        activeTimers: updated.activeTimers
      });
      
      // Also emit to all task members to ensure they get the update
      (updated.members || []).forEach((m: any) => {
        socketManager.emitToUser(m.toString(), 'task:timers:update', {
          taskId: (updated._id as any).toString(),
          totalElapsed: updated.totalElapsed,
          activeTimers: updated.activeTimers
        });
      });
      
      res.status(STATUS.OK).json({ task: updated });
    } catch (err) {
      next(err);
    }
  },

  delete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const deleted = await TaskService.deleteTask(req.params.id, userId);
      if (deleted) {
        (deleted.members || []).forEach((m: any) => socketManager.emitToUser(m.toString(), 'task:deleted', { taskId: deleted._id }));
      }
      res.status(STATUS.OK).json({ success: true });
    } catch (err) {
      next(err);
    }
  }
};
