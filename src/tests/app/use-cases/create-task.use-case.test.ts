import { faker } from '@faker-js/faker';
import { describe, it, expect } from 'vitest';
import { CreateTaskUseCase } from '../../../app/use-cases/create-task.use-case.js';
import type { Task } from '../../../app/entities/task.entity.js';
import type { TaskPrimitive } from '../../../app/entities/task.entity.js';
import type { TaskRepository } from '../../../app/repositories/task.repository.js';

class FakeTaskRepository implements TaskRepository {
	public createdTask: Task | null = null;
	public createdCount = 0;

	async create(task: Task): Promise<void> {
		this.createdTask = task;
		this.createdCount++;
	}

	async findById(): Promise<Task | null> {
		return null;
	}
	async findAllByOwner(): Promise<Task[]> {
		return [];
	}
	async delete(): Promise<void> {}
	async update(): Promise<void> {}
}

describe('CreateTaskUseCase', () => {
	it('should create a task and call repo.create with a Task instance', async () => {
		// Arrange
		const repo = new FakeTaskRepository();
		const useCase = new CreateTaskUseCase(repo);

		const ownerId = crypto.randomUUID();
		const title = faker.lorem.words(3);
		const description = faker.lorem.sentence();

		// Act
		const result = await useCase.execute({ ownerId, title, description });

		// Assert
		expect(repo.createdCount).toBe(1);
		expect(repo.createdTask).not.toBeNull();

		const task = repo.createdTask as Task;
		const primitive: TaskPrimitive = task.toPrimitives();

		expect(primitive.ownerId).toBe(ownerId);
		expect(primitive.title).toBe(title);
		expect(primitive.description).toBe(description);
		expect(primitive.id).toHaveLength(36);

		expect(result).toEqual(primitive);
		expect(typeof result.createdAt).toBe('string');
		expect(typeof result.updatedAt).toBe('string');
	});

	it('should create a task even when description is omitted', async () => {
		const repo = new FakeTaskRepository();
		const useCase = new CreateTaskUseCase(repo);

		const ownerId = crypto.randomUUID();
		const title = faker.lorem.words(2);

		const result = await useCase.execute({ ownerId, title });

		expect(repo.createdCount).toBe(1);

		const task = repo.createdTask as Task;
		const primitive = task.toPrimitives();

		expect(primitive.description).toBe('');
		expect(result.description).toBe('');
	});

	it('should bubble up repository errors', async () => {
		class ErrorRepo extends FakeTaskRepository {
			override async create(): Promise<void> {
				throw new Error('db failure');
			}
		}

		const repo = new ErrorRepo();
		const useCase = new CreateTaskUseCase(repo);

		const ownerId = crypto.randomUUID();
		const title = faker.lorem.words(2);

		await expect(useCase.execute({ ownerId, title })).rejects.toThrow('db failure');
	});
});
