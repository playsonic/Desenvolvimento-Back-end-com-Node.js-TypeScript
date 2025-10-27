import fastify from 'fastify';
import {
	serializerCompiler,
	validatorCompiler,
	type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import { ZodError } from 'zod';
import { userRoutes } from './routes/user.routes.js';

const server = fastify({
	logger: true,
}).withTypeProvider<ZodTypeProvider>();

server.setValidatorCompiler(validatorCompiler);
server.setSerializerCompiler(serializerCompiler);

server.register(userRoutes);

server.setErrorHandler((error, _request, reply) => {
	if (error instanceof ZodError)
		return reply
			.status(400)
			.send({ message: 'Validation error.', issues: error.message });

	server.log.error(error);

	return reply.status(500).send({ message: error.message });
});

export { server };
