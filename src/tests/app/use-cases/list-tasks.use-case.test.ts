import { describe, it, expect } from 'vitest';
import { faker } from '@faker-js/faker';
import { ListTasksUseCase } from '../../../app/use-cases/list-tasks.usecase.js'; // ajuste o caminho se necessário
import { Task as TaskEntity } from '../../../app/entities/task.entity.js';
import type { Task } from '../../../app/entities/task.entity.js';
import type { TaskRepository } from '../../../app/repositories/task.repository.js';


class FakeTaskRepository implements TaskRepository {
	public storedTasks: Task[] = [];
	public findAllByOwnerCalledWith: string | null = null;
	public findAllByOwnerCount = 0;

	async create(_task: Task): Promise<void> {
	}
	async findById(_id: string): Promise<Task | null> {
		return null;
	}
	async findAllByOwner(ownerId: string): Promise<Task[]> {
		this.findAllByOwnerCalledWith = ownerId;
		this.findAllByOwnerCount++;

        return this.storedTasks.filter((t) => t.ownerId === ownerId);
	}
	async delete(_id: string): Promise<void> {}
	async update(_task: Task): Promise<void> {}
}

describe('ListTasksUseCase', () => {
	it('should return empty array when there are no tasks for the owner', async () => {
		const repo = new FakeTaskRepository();
		const useCase = new ListTasksUseCase(repo);

		const ownerId = crypto.randomUUID();

		const result = await useCase.execute(ownerId);

		expect(Array.isArray(result)).toBe(true);
		expect(result).toHaveLength(0);
		expect(repo.findAllByOwnerCalledWith).toBe(ownerId);
		expect(repo.findAllByOwnerCount).toBe(1);
	});

	it('should return task primitives for the requested owner', async () => {
		const repo = new FakeTaskRepository();
		const useCase = new ListTasksUseCase(repo);

		const ownerA = crypto.randomUUID();
		const ownerB = crypto.randomUUID();

		const t1 = TaskEntity.create({ ownerId: ownerA, title: faker.lorem.words(2) });
		const t2 = TaskEntity.create({ ownerId: ownerA, title: faker.lorem.words(2) });
		const t3 = TaskEntity.create({ ownerId: ownerB, title: faker.lorem.words(2) });

		repo.storedTasks.push(t3, t1, t2);

		// Act
		const result = await useCase.execute(ownerA);

		// Assert
		expect(Array.isArray(result)).toBe(true);
		expect(result).toHaveLength(2);

		const expectedIds = [t1.id, t2.id];
		const resultIds = result.map((r) => r.id);

		expect(resultIds).toEqual(expect.arrayContaining(expectedIds));

		for (const primitive of result) {
			expect(primitive.ownerId).toBe(ownerA);
			expect(typeof primitive.title).toBe('string');
			expect(typeof primitive.id).toBe('string');
			expect(typeof primitive.createdAt).toBe('string');
		}

		expect(repo.findAllByOwnerCalledWith).toBe(ownerA);
		expect(repo.findAllByOwnerCount).toBe(1);
	});

	it('should bubble up repository errors', async () => {
		class ErrorRepo extends FakeTaskRepository {
			override async findAllByOwner(_ownerId: string): Promise<Task[]> {
				throw new Error('db failure');
			}
		}

		const repo = new ErrorRepo();
		const useCase = new ListTasksUseCase(repo);

		const ownerId = crypto.randomUUID();

		await expect(useCase.execute(ownerId)).rejects.toThrow('db failure');
	});
});
