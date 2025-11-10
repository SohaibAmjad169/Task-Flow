import axiosClient from "./axiosClient";
import type { Priority, Status } from "../types/task";

export const loginApi = (data: { email: string; password: string }) =>
  axiosClient.post("/auth/login", data);

export const registerApi = (data: { email: string; password: string; name?: string }) =>
  axiosClient.post("/auth/register", data);

export const fetchTasksApi = () =>
  axiosClient.get("/tasks");

export const createTaskApi = (data: { 
  title: string; 
  description?: string; 
  members?: string[];
  priority?: Priority;
  status?: Status;
  progress?: number;
  startDate?: string;
  dueDate?: string;
  assignee?: string;
  team?: string;
}) =>
  axiosClient.post("/tasks", data);

export const getTaskApi = (id: string) =>
  axiosClient.get(`/tasks/${id}`);

export const updateTaskApi = (id: string, data: { 
  title?: string; 
  description?: string;
  priority?: Priority;
  status?: Status;
  progress?: number;
  startDate?: string;
  dueDate?: string;
  assignee?: string;
  team?: string;
}) =>
  axiosClient.patch(`/tasks/${id}`, data);

export const deleteTaskApi = (id: string) =>
  axiosClient.delete(`/tasks/${id}`);

export const startTimerApi = (id: string) =>
  axiosClient.post(`/tasks/${id}/start`);

export const stopTimerApi = (id: string) =>
  axiosClient.post(`/tasks/${id}/stop`);
