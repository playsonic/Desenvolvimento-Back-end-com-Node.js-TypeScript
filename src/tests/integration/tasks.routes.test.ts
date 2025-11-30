import { faker } from '@faker-js/faker';
import { server } from '../../infra/http/server.js';
import type { InjectOptions } from 'light-my-request';
import type { TaskPrimitive } from '../../app/entities/task.entity.js';

describe('Tasks routes (Fastify)', () => {

	
	let authToken: string;
	let userId: string;

	const injectAuth = (opts: InjectOptions) =>
	server.inject({
		...opts,
		headers: {
			...(opts || undefined).headers,
			Authorization: `Bearer ${authToken}`,
		},
	});


	beforeAll(async () => {
		await server.ready();

		const userPayload = {
			name: faker.person.fullName(),
			email: faker.internet.email(),
			password: 'P@ssw0rd123',
		};

		const createUserRes = await server.inject({
			method: 'POST',
			url: '/users',
			payload: userPayload,
		});

		expect([201, 200]).toContain(createUserRes.statusCode);
		const createUserBody = createUserRes.json();
		userId = createUserBody?.id ?? createUserBody?.data?.id;

		const authRes = await server.inject({
			method: 'POST',
			url: '/sessions',
			payload: { email: userPayload.email, password: userPayload.password },
		});

		expect(200).toBe(authRes.statusCode);
		const authBody = authRes.json();
		authToken = authBody?.token ?? authBody?.data?.token;
	});

	afterAll(async () => {
		await server.close();
	});

	it('should create a task', async () => {
		const payload = {
			title: faker.lorem.words(3),
			description: faker.lorem.sentence(),
			done: false,
		};

		const res = await injectAuth({
			method: 'POST',
			url: '/tasks',
			payload,
		});

		expect(res.statusCode).toBe(201);
		const body = res.json();
		expect(body).toBeDefined();
		expect(body.id).toBeDefined();
		expect(body.ownerId ?? body.userId).toBe(userId);
		expect(body.title).toBe(payload.title);
		expect(body.description).toBe(payload.description);
		expect(body.done).toBe(false);
	});

	it('should fail to create a task without title', async () => {
		const payload = {
			title: '',
			description: faker.lorem.sentence(),
			done: false,
		};

		const res = await injectAuth({
			method: 'POST',
			url: '/tasks',
			payload,
		});

		expect(res.statusCode).toBe(400);
	});

it('should list tasks for the authenticated user', async () => {
	const t1 = { title: faker.lorem.words(2), description: faker.lorem.sentence() };
	const t2 = { title: faker.lorem.words(2), description: faker.lorem.sentence() };

	const r1 = await injectAuth({
		method: 'POST',
		url: '/tasks',
		payload: t1,
	});
	expect(r1.statusCode).toBe(201);
	const r1Body = r1.json() as TaskPrimitive;

	const r2 = await injectAuth({
		method: 'POST',
		url: '/tasks',
		payload: t2,
	});
	expect(r2.statusCode).toBe(201);
	const r2Body = r2.json() as TaskPrimitive;

	const listRes = await injectAuth({
		method: 'GET',
		url: '/tasks',
	});
	expect(listRes.statusCode).toBe(200);

	const listBody = listRes.json() as TaskPrimitive[];

	expect(Array.isArray(listBody)).toBe(true);

	const ids = listBody.map((task) => task.id);
	expect(ids).toEqual(expect.arrayContaining([r1Body.id, r2Body.id]));

	for (const task of listBody) {
		expect(task.ownerId).toBe(userId);
	}
});

	it('should get a task by id', async () => {
		const payload = { title: faker.lorem.words(3), description: faker.lorem.sentence() };
		const createRes = await injectAuth({ method: 'POST', url: '/tasks', payload });
		expect(createRes.statusCode).toBe(201);
		const taskId = createRes.json().id;

		const getRes = await injectAuth({ method: 'GET', url: `/tasks/${taskId}` });
		expect(getRes.statusCode).toBe(200);
		const body = getRes.json();
		expect(body.id).toBe(taskId);
		expect(body.title).toBe(payload.title);
	});

	it('should delete (soft) a task and then return 404 when fetching it', async () => {
		const payload = { title: faker.lorem.words(3), description: faker.lorem.sentence() };
		const createRes = await injectAuth({ method: 'POST', url: '/tasks', payload });
		expect(createRes.statusCode).toBe(201);
		const taskId = createRes.json().id;

		const delRes = await injectAuth({ method: 'DELETE', url: `/tasks/${taskId}` });
		expect([204, 200]).toContain(delRes.statusCode);

		const fetchAfterDelete = await injectAuth({ method: 'GET', url: `/tasks/${taskId}` });
		expect([404, 410]).toContain(fetchAfterDelete.statusCode);
	});
});
