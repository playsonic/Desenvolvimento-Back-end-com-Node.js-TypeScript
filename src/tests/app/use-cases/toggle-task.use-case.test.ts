import { describe, it, expect } from 'vitest';
import { faker } from '@faker-js/faker';
import { ToggleTaskUseCase } from '../../../app/use-cases/toggle-task.use-case.js';
import { Task as TaskEntity } from '../../../app/entities/task.entity.js';
import type { Task } from '../../../app/entities/task.entity.js';
import type { TaskRepository } from '../../../app/repositories/task.repository.js';


class FakeTaskRepository implements TaskRepository {
	public storedTask: Task | null = null;
	public updateCalledWith: Task | null = null;
	public updateCount = 0;

	async create(_task: Task): Promise<void> {
		
	}
	async findById(id: string): Promise<Task | null> {
		if (!this.storedTask) return null;
		return this.storedTask.id === id ? this.storedTask : null;
	}
	async findAllByOwner(_ownerId: string): Promise<Task[]> {
		return [];
	}
	async delete(_id: string): Promise<void> {
		
	}
	async update(task: Task): Promise<void> {
		this.updateCalledWith = task;
		this.updateCount++;
		if (this.storedTask && this.storedTask.id === task.id) {
			this.storedTask = task;
		}
	}
}

describe('ToggleTaskUseCase', () => {
	it('should flip done when done is omitted', async () => {
		const repo = new FakeTaskRepository();
		const useCase = new ToggleTaskUseCase(repo);

		const ownerId = crypto.randomUUID();
		// create task inicialmente undone (default false)
		const task = TaskEntity.create({ ownerId, title: faker.lorem.words(2) });
		repo.storedTask = task;

		// Act: toggle without done -> should mark done
		const result1 = await useCase.execute({ id: task.id, ownerId });
		expect(repo.updateCount).toBe(1);
		expect(result1.done).toBe(true);

		// Act: toggle again without done -> should mark undone
		const result2 = await useCase.execute({ id: task.id, ownerId });
		expect(repo.updateCount).toBe(2);
		expect(result2.done).toBe(false);
	});

	it('should set done to true when done: true is provided', async () => {
		const repo = new FakeTaskRepository();
		const useCase = new ToggleTaskUseCase(repo);

		const ownerId = crypto.randomUUID();
		// create a task already done=false
		const task = TaskEntity.create({ ownerId, title: faker.lorem.words(2) });
		repo.storedTask = task;

		const result = await useCase.execute({ id: task.id, ownerId, done: true });

		expect(repo.updateCount).toBe(1);
		expect(result.done).toBe(true);
	});

	it('should set done to false when done: false is provided', async () => {
		const repo = new FakeTaskRepository();
		const useCase = new ToggleTaskUseCase(repo);

		const ownerId = crypto.randomUUID();
		// create a task initially done = true by manually toggling
		const task = TaskEntity.create({ ownerId, title: faker.lorem.words(2) });
		task.markDone(); // now done === true
		repo.storedTask = task;

		const result = await useCase.execute({ id: task.id, ownerId, done: false });

		expect(repo.updateCount).toBe(1);
		expect(result.done).toBe(false);
	});

	it('should throw "Task not found" when repository returns null', async () => {
		const repo = new FakeTaskRepository();
		const useCase = new ToggleTaskUseCase(repo);

		const someId = crypto.randomUUID();
		const ownerId = crypto.randomUUID();

		await expect(useCase.execute({ id: someId, ownerId })).rejects.toThrow('Task not found');
		expect(repo.updateCount).toBe(0);
	});

	it('should throw "Not allowed" when ownerId does not match', async () => {
		const repo = new FakeTaskRepository();
		const useCase = new ToggleTaskUseCase(repo);

		const ownerId = crypto.randomUUID();
		const otherOwner = crypto.randomUUID();

		const task = TaskEntity.create({ ownerId, title: faker.lorem.words(2) });
		repo.storedTask = task;

		await expect(
			useCase.execute({ id: task.id, ownerId: otherOwner }),
		).rejects.toThrow('Not allowed');

		expect(repo.updateCount).toBe(0);
	});

	it('should bubble up repository update errors', async () => {
		// repo that fails on update
		class ErrorRepo extends FakeTaskRepository {
			override async update(_task: Task): Promise<void> {
				throw new Error('db failure');
			}
		}

		const repo = new ErrorRepo();
		const useCase = new ToggleTaskUseCase(repo);

		const ownerId = crypto.randomUUID();
		const task = TaskEntity.create({ ownerId, title: faker.lorem.words(2) });
		repo.storedTask = task;

		await expect(useCase.execute({ id: task.id, ownerId })).rejects.toThrow('db failure');
	});
});
