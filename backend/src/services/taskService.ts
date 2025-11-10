import { TaskRepository } from '../repositories/taskRepository';
import { AppError } from '../errors/AppError';
import { STATUS } from '../constants/statusCodes';
import mongoose from 'mongoose';

export const TaskService = {
  createTask: async (
    title: string, 
    description: string | undefined, 
    members: string[],
    priority?: 'low' | 'medium' | 'high' | 'urgent',
    status?: 'not-started' | 'in-progress' | 'on-hold' | 'completed',
    progress?: number,
    startDate?: Date,
    dueDate?: Date,
    assignee?: string,
    team?: string
  ) => {
    if (!title) throw new AppError('Title is required', STATUS.UNPROCESSABLE_ENTITY);
    const uniqueMembers = Array.from(new Set(members));
    const payload: any = { 
      title, 
      description, 
      members: uniqueMembers.map(m => new mongoose.Types.ObjectId(m)), 
      totalElapsed: 0, 
      activeTimers: [],
      priority: priority || 'medium',
      status: status || 'not-started',
      progress: progress !== undefined ? progress : 0,
      startDate,
      dueDate,
      assignee: assignee ? new mongoose.Types.ObjectId(assignee) : undefined,
      team
    };
    const task = await TaskRepository.create(payload);
    return task;
  },

  getTask: async (taskId: string) => {
    const task = await TaskRepository.findById(taskId);
    if (!task) throw new AppError('Task not found', STATUS.NOT_FOUND);
    return task;
  },

  listForUser: async (userId: string) => {
    return TaskRepository.findForUser(userId);
  },

  updateTask: async (taskId: string, userId: string, update: Partial<any>) => {
    const t = await TaskRepository.findById(taskId);
    if (!t) throw new AppError('Task not found', STATUS.NOT_FOUND);
    if (!t.members.map(m => m.toString()).includes(userId)) throw new AppError('Forbidden', STATUS.FORBIDDEN);
    const allowed: Partial<any> = {};
    if (update.title !== undefined) allowed.title = update.title;
    if (update.description !== undefined) allowed.description = update.description;
    if (update.members !== undefined && Array.isArray(update.members)) allowed.members = update.members.map((m: string) => new mongoose.Types.ObjectId(m));
    if (update.priority !== undefined) allowed.priority = update.priority;
    if (update.status !== undefined) allowed.status = update.status;
    if (update.progress !== undefined) allowed.progress = update.progress;
    if (update.startDate !== undefined) allowed.startDate = update.startDate;
    if (update.dueDate !== undefined) allowed.dueDate = update.dueDate;
    if (update.assignee !== undefined) allowed.assignee = update.assignee ? new mongoose.Types.ObjectId(update.assignee) : undefined;
    if (update.team !== undefined) allowed.team = update.team;
    const updated = await TaskRepository.updateById(taskId, allowed);
    return updated;
  },

  startTimer: async (taskId: string, userId: string) => {
    const t = await TaskRepository.findById(taskId);
    if (!t) throw new AppError('Task not found', STATUS.NOT_FOUND);
    if (!t.members.map(m => m.toString()).includes(userId)) throw new AppError('Forbidden', STATUS.FORBIDDEN);
    const now = new Date();
    const updated = await TaskRepository.atomicStartTimer(taskId, userId, now);
    if (!updated) throw new AppError('Timer already started or task missing', STATUS.BAD_REQUEST);
    return updated;
  },

  stopTimer: async (taskId: string, userId: string) => {
    const t = await TaskRepository.findById(taskId);
    if (!t) throw new AppError('Task not found', STATUS.NOT_FOUND);
    if (!t.members.map(m => m.toString()).includes(userId)) throw new AppError('Forbidden', STATUS.FORBIDDEN);
    const now = new Date();
    const updated = await TaskRepository.atomicStopTimer(taskId, userId, now);
    if (!updated) throw new AppError('Failed to stop timer', STATUS.INTERNAL_ERROR);
    return updated;
  },

  deleteTask: async (taskId: string, userId: string) => {
    const t = await TaskRepository.findById(taskId);
    if (!t) throw new AppError('Task not found', STATUS.NOT_FOUND);
    if (!t.members.map(m => m.toString()).includes(userId)) throw new AppError('Forbidden', STATUS.FORBIDDEN);
    await TaskRepository.deleteById(taskId);
    return t;
  }
};
