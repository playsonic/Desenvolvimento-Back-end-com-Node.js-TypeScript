import type { Task } from "../entities/task.entity.js";

export interface TaskRepository {
  create(task: Task): Promise<void>;
  update(task: Task): Promise<void>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Task | null>;
  findAllByOwner(ownerId: string): Promise<Task[]>;
}
