import { env, isDev, isTest } from 'config/env.js';
import { DataSource } from 'typeorm';
import { UserModel } from './models/user.model.js';

export const AppDataSource = new DataSource({
	type: 'postgres',
	host: env.DB_HOST,
	port: env.DB_PORT,
	username: env.DB_USER,
	password: env.DB_PASS,
	database: isTest ? `${env.DB_NAME}_test` : env.DB_NAME,

	synchronize: isDev || isTest,
	logging: isDev,

	entities: [UserModel],
	migrations: [],
});
