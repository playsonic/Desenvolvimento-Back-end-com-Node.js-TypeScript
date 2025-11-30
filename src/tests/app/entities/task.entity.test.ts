import { faker } from '@faker-js/faker';
import { Task } from '../../../app/entities/task.entity.js';
import { AppError } from '../../../app/errors/app-error.js';


describe('Task Entity', () => {
	it('should create a task', async () => {
		// Prepare
		const payload = {
			ownerId: crypto.randomUUID(),
			title: faker.lorem.words(3),
			description: faker.lorem.sentence(),
			done: false,
		};

		// Act
		const task = Task.create(payload);

		// Assert
		expect(task).toBeInstanceOf(Task);
		expect(task.id).toHaveProperty('length', 36);
		expect(task.ownerId).toBe(payload.ownerId);
		expect(task.title).toBe(payload.title);
		expect(task.description).toBe(payload.description);
		expect(task.done).toBe(false);
		expect(task.createdAt).toBeInstanceOf(Date);
		expect(task.updatedAt).toBeInstanceOf(Date);
		expect(task.deletedAt).toBeUndefined();
	});

	it('should fail if trying to create task without title', async () => {
		// Prepare
		const payload = {
			ownerId: crypto.randomUUID(),
			title: '',
			description: faker.lorem.sentence(),
			done: false,
		};

		// Act
		const act = () => Task.create(payload);

		// Assert
		expect(act).toThrow(AppError);
	});

	

	it('should delete a task', async () => {
		// Prepare
		const payload = {
			ownerId: crypto.randomUUID(),
			title: faker.lorem.words(3),
			description: faker.lorem.sentence(),
			done: false,
		};

		const task = Task.create(payload);

		// Act
		task.delete();

		// Assert
		 expect(task.deletedAt).toBeInstanceOf(Date);
	});

	it('should convert task to primitive values', async () => {
		// Prepare
		const payload = {
			ownerId: crypto.randomUUID(),
			title: faker.lorem.words(3),
			description: faker.lorem.sentence(),
			done: false,
		};

		const task = Task.create(payload);

		// Act
		const primitive = task.toPrimitives();

		// Assert
		expect(primitive.id).toBe(task.id);
		expect(primitive.ownerId).toBe(task.ownerId);
		expect(primitive.title).toBe(task.title);
		expect(primitive.description).toBe(task.description ?? '');
		expect(primitive.done).toBe(task.done);
		expect(primitive.createdAt).toBe(task.createdAt.toISOString());
		expect(primitive.updatedAt).toBe(task.updatedAt.toISOString());
		expect(primitive.deletedAt).toBe(task.deletedAt ? task.deletedAt.toISOString() : null);
	});
});
