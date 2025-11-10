import { TaskModel } from '../models/Task';
import mongoose from 'mongoose';
import { ITask } from '../models/Task';

export const TaskRepository = {
  create: (payload: Partial<ITask>) => TaskModel.create(payload),

  findById: (id: string) => TaskModel.findById(id).exec(),

  findForUser: (userId: string) => TaskModel.find({ members: userId }).lean().exec(),

  updateById: (id: string, update: Partial<ITask>) => TaskModel.findByIdAndUpdate(id, update, { new: true }).exec(),

  atomicStartTimer: async (taskId: string, userId: string, startedAt: Date) => {
    const objId = new mongoose.Types.ObjectId(userId);
    const updated = await TaskModel.findOneAndUpdate(
      { _id: taskId, 'activeTimers.userId': { $ne: objId } },
      { $push: { activeTimers: { userId: objId, startedAt } } },
      { new: true }
    ).exec();
    return updated;
  },

  atomicStopTimer: async (taskId: string, userId: string, now: Date) => {
    const session = await TaskModel.db.startSession();
    session.startTransaction();
    try {
      const task = await TaskModel.findById(taskId).session(session);
      if (!task) {
        await session.abortTransaction();
        session.endSession();
        return null;
      }
      const idx = task.activeTimers.findIndex(t => t.userId.toString() === userId);
      if (idx === -1) {
        await session.commitTransaction();
        session.endSession();
        return task;
      }
      const startedAt = task.activeTimers[idx].startedAt;
      const deltaSec = Math.max(0, Math.floor((now.getTime() - startedAt.getTime()) / 1000));
      task.totalElapsed = (task.totalElapsed || 0) + deltaSec;
      task.activeTimers.splice(idx, 1);
      await task.save({ session });
      await session.commitTransaction();
      session.endSession();
      return task;
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  },

  deleteById: (id: string) => TaskModel.findByIdAndDelete(id).exec()
};
