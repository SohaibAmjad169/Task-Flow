import { Schema, model, Document, Types } from 'mongoose';

export interface IActiveTimer {
  userId: Types.ObjectId;
  startedAt: Date;
}

export interface ITask extends Document {
  title: string;
  description?: string;
  members: Types.ObjectId[];
  totalElapsed: number;
  activeTimers: IActiveTimer[];
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  status?: 'not-started' | 'in-progress' | 'on-hold' | 'completed';
  progress?: number;
  startDate?: Date;
  dueDate?: Date;
  assignee?: Types.ObjectId;
  team?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ActiveTimerSchema = new Schema<IActiveTimer>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  startedAt: { type: Date, required: true }
}, { _id: false });

const TaskSchema = new Schema<ITask>({
  title: { type: String, required: true },
  description: { type: String },
  members: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
  totalElapsed: { type: Number, required: true, default: 0 },
  activeTimers: { type: [ActiveTimerSchema], default: [] },
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'urgent'], 
    default: 'medium' 
  },
  status: { 
    type: String, 
    enum: ['not-started', 'in-progress', 'on-hold', 'completed'], 
    default: 'not-started' 
  },
  progress: { 
    type: Number, 
    min: 0, 
    max: 100, 
    default: 0 
  },
  startDate: { type: Date },
  dueDate: { type: Date },
  assignee: { type: Schema.Types.ObjectId, ref: 'User' },
  team: { type: String }
}, { timestamps: true });

TaskSchema.index({ members: 1 });

export const TaskModel = model<ITask>('Task', TaskSchema);
