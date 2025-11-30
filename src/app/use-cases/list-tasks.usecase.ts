import type { TaskRepository } from "../repositories/task.repository.js";

export class ListTasksUseCase {
  constructor(private repo: TaskRepository) {}

  async execute(ownerId: string) {
    const tasks = await this.repo.findAllByOwner(ownerId);
    return tasks.map((t) => t.toPrimitives());
  }
}
