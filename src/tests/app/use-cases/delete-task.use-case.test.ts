import { describe, it, expect } from 'vitest';
import { DeleteTaskUseCase } from '../../../app/use-cases/delete-task.use-case.js';
import type { Task } from '../../../app/entities/task.entity.js';
import { Task as TaskEntity } from '../../../app/entities/task.entity.js';
import type { TaskRepository } from '../../../app/repositories/task.repository.js';

class FakeTaskRepository implements TaskRepository {
	public storedTask: Task | null = null;
	public deleteCalledWith: string | null = null;
	public deleteCount = 0;

	async create(_task: Task): Promise<void> {
	}
	async findById(id: string): Promise<Task | null> {
		if (!this.storedTask) return null;
		return this.storedTask.id === id ? this.storedTask : null;
	}
	async findAllByOwner(_ownerId: string): Promise<Task[]> {
		return [];
	}
	async delete(id: string): Promise<void> {
		this.deleteCalledWith = id;
		this.deleteCount++;
		if (this.storedTask && this.storedTask.id === id) {
			this.storedTask = null;
		}
	}
	async update(_task: Task): Promise<void> {
	}
}

describe('DeleteTaskUseCase', () => {
	it('should delete a task when owner matches and return deleted true', async () => {
		// Arrange
		const repo = new FakeTaskRepository();
		const useCase = new DeleteTaskUseCase(repo);

		const ownerId = crypto.randomUUID();
		const title = 'some title';

		
		const task = TaskEntity.create({ ownerId, title });
		repo.storedTask = task;

		// Act
		const result = await useCase.execute({ id: task.id, ownerId });

		// Assert
		expect(repo.deleteCount).toBe(1);
		expect(repo.deleteCalledWith).toBe(task.id);
		expect(result).toEqual({ deleted: true });
	});

	it('should throw "Task not found" when repository returns null', async () => {
		const repo = new FakeTaskRepository();
		const useCase = new DeleteTaskUseCase(repo);

		const someId = crypto.randomUUID();
		const ownerId = crypto.randomUUID();

		await expect(useCase.execute({ id: someId, ownerId })).rejects.toThrow('Task not found');
		expect(repo.deleteCount).toBe(0);
	});

	it('should throw "Not allowed" when ownerId does not match', async () => {
		const repo = new FakeTaskRepository();
		const useCase = new DeleteTaskUseCase(repo);

		const ownerId = crypto.randomUUID();
		const otherOwner = crypto.randomUUID();

		const task = TaskEntity.create({ ownerId, title: 'title' });
		repo.storedTask = task;

		await expect(useCase.execute({ id: task.id, ownerId: otherOwner })).rejects.toThrow(
			'Not allowed',
		);

		// garante que não chamou delete
		expect(repo.deleteCount).toBe(0);
	});

	it('should bubble up repository delete errors', async () => {
		class ErrorRepo extends FakeTaskRepository {
			override async delete(_id: string): Promise<void> {
				throw new Error('db failure');
			}
		}

		const repo = new ErrorRepo();
		const useCase = new DeleteTaskUseCase(repo);

		const ownerId = crypto.randomUUID();
		const task = TaskEntity.create({ ownerId, title: 'title' });
		repo.storedTask = task;

		await expect(useCase.execute({ id: task.id, ownerId })).rejects.toThrow('db failure');
	});
});
