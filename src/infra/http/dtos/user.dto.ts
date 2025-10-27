import z from 'zod/v4';

export const createUserBodySchema = z.object({
	name: z.string().min(3, 'Name must be at least 3 characters long.'),
	email: z.email('Invalid email address'),
	password: z.string().min(8, 'Password must be at least 8 characters long.'),
});

export type CreateUserBody = z.infer<typeof createUserBodySchema>;

export const createUserSchema = {
	body: createUserBodySchema,
};
