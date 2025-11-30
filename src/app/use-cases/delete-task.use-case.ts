import type { TaskRepository } from "../repositories/task.repository.js";

export class DeleteTaskUseCase {
  constructor(private repo: TaskRepository) {}

  async execute(input: { id: string; ownerId: string }) {
    const task = await this.repo.findById(input.id);
    if (!task) throw new Error('Task not found');
    if (task.ownerId !== input.ownerId) throw new Error('Not allowed');

    await this.repo.delete(input.id);

    return { deleted: true };
  }
}
