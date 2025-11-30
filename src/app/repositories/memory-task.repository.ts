import type { Task } from "../entities/task.entity.js";
import type { TaskRepository } from "./task.repository.js";

export class InMemoryTaskRepository implements TaskRepository {
  private items: Map<string, Task> = new Map();

  async create(task: Task): Promise<void> {
    this.items.set(task.id, task);
  }

  async update(task: Task): Promise<void> {
    if (!this.items.has(task.id)) throw new Error('Task not found');
    this.items.set(task.id, task);
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async findById(id: string): Promise<Task | null> {
    return this.items.get(id) ?? null;
  }

  async findAllByOwner(ownerId: string): Promise<Task[]> {
    return Array.from(this.items.values()).filter((t) => t.ownerId === ownerId);
  }
}
