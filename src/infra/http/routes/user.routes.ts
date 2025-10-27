import type { FastifyInstance } from 'fastify';
import { CreateUserUseCase } from '../../../app/use-cases/create-user.use-case.js';
import { AppDataSource } from '../../database/typeorm/data-source.js';
import { UserModel } from '../../database/typeorm/models/user.model.js';
import { TypeORMUserRepository } from '../../database/typeorm/repositories/user.repository.js';
import { CreateUserController } from '../controllers/create-user.controller.js';
import { createUserSchema } from '../dtos/user.dto.js';

export async function userRoutes(app: FastifyInstance) {
	const typeOrmUserRepository = new TypeORMUserRepository(
		AppDataSource.getRepository(UserModel),
	);

	const createUserUseCase = new CreateUserUseCase(typeOrmUserRepository),
		createUserController = new CreateUserController(createUserUseCase);

	app.post(
		'/users',
		{
			schema: createUserSchema,
		},
		createUserController.handle.bind(createUserController),
	);
}
