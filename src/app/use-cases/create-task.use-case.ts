import { Task } from '../entities/task.entity.js';
import { v4 as uuidv4 } from 'uuid';
import type { TaskRepository } from '../repositories/task.repository.js';

export class CreateTaskUseCase {
  constructor(private repo: TaskRepository) {}

  async execute(input: { ownerId: string; title: string; description?: string }) {
    const id = uuidv4();
    const payload = input.description === undefined
  ? { ownerId: input.ownerId, title: input.title }
  : { ownerId: input.ownerId, title: input.title, description: input.description };

const task = Task.create(payload, id);

    await this.repo.create(task);

    return task.toPrimitives();
  }
}
