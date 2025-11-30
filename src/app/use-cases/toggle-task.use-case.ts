import type { TaskRepository } from "../repositories/task.repository.js";

export class ToggleTaskUseCase {
  constructor(private repo: TaskRepository) {}

  async execute(input: { id: string; ownerId: string; done?: boolean }) {
    const task = await this.repo.findById(input.id);
    if (!task) throw new Error('Task not found');
    if (task.ownerId !== input.ownerId) throw new Error('Not allowed');

    if (typeof input.done === 'boolean') {
      if (input.done) task.markDone();
      else task.markUndone();
    } else {
      if (task.done) task.markUndone();
      else task.markDone();
    }

    await this.repo.update(task);

    return task.toPrimitives();
  }
}
