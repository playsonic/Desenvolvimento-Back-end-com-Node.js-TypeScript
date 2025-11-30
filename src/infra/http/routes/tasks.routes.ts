import type { FastifyPluginAsync } from "fastify";
import { InMemoryTaskRepository } from "../../../app/repositories/memory-task.repository.js";
import { CreateTaskUseCase } from "../../../app/use-cases/create-task.use-case.js";
import { DeleteTaskUseCase } from "../../../app/use-cases/delete-task.use-case.js";
import { ListTasksUseCase } from "../../../app/use-cases/list-tasks.usecase.js";
import { ToggleTaskUseCase } from "../../../app/use-cases/toggle-task.use-case.js";
import { TaskNotAllowedError } from "../../../app/errors/application/task-not-allowed.error.js";
import { TaskNotFoundError } from "../../../app/errors/application/task-not-found.error.js";

const repo = new InMemoryTaskRepository();
const createTask = new CreateTaskUseCase(repo);
const toggleTask = new ToggleTaskUseCase(repo);
const listTasks = new ListTasksUseCase(repo);
const deleteTask = new DeleteTaskUseCase(repo);

export const tasksRoutes: FastifyPluginAsync = async (server) => {
  server.post<{
    Body: { ownerId?: string; title: string; description?: string };
    Headers: { 'owner-id'?: string };
  }>('/tasks', async (request, reply) => {
    const ownerId = request.headers['owner-id'] ?? request.body.ownerId;
    const { title, description } = request.body;

    if (!ownerId) return reply.status(400).send({ message: 'ownerId required' });
    if (!title) return reply.status(400).send({ message: 'title required' });

    type CreateTaskInputDTO = {
      ownerId: string;
      title: string;
      description?: string;
    };

    const input: CreateTaskInputDTO = {
      ownerId,
      title,
      ...(description !== undefined ? { description } : {}),
    };

    try {
      const task = await createTask.execute(input);
      return reply.status(201).send(task);
    } catch (err: unknown) {
      if (err instanceof TaskNotFoundError) return reply.status(404).send({ message: err.message });
      if (err instanceof TaskNotAllowedError) return reply.status(403).send({ message: err.message });

      const message = err instanceof Error ? err.message : 'Unknown error';
      return reply.status(500).send({ message });
    }
  });

  server.patch<{
    Params: { id: string };
    Body: { done?: boolean };
    Headers: { 'owner-id'?: string };
  }>('/tasks/:id', async (request, reply) => {
    const { id } = request.params;
    const { done } = request.body;
    const ownerId = request.headers['owner-id'];

    if (!ownerId) return reply.status(400).send({ message: 'ownerId required' });

    type ToggleTaskInputDTO = { id: string; ownerId: string; done?: boolean };
    const input: ToggleTaskInputDTO = {
      id,
      ownerId,
      ...(done !== undefined ? { done } : {}),
    };

    try {
      const task = await toggleTask.execute(input);
      return reply.send(task);
    } catch (err: unknown) {
      if (err instanceof TaskNotFoundError) return reply.status(404).send({ message: err.message });
      if (err instanceof TaskNotAllowedError) return reply.status(403).send({ message: err.message });

      const message = err instanceof Error ? err.message : 'Unknown error';
      return reply.status(500).send({ message });
    }
  });

  server.get<{
    Querystring: { ownerId?: string };
    Headers: { 'owner-id'?: string };
  }>('/tasks', async (request, reply) => {
    const ownerId = request.headers['owner-id'] ?? request.query.ownerId;
    if (!ownerId) return reply.status(400).send({ message: 'ownerId required' });

    try {
      const tasks = await listTasks.execute(ownerId);
      return reply.send(tasks);
    } catch (err: unknown) {
      if (err instanceof TaskNotFoundError) return reply.status(404).send({ message: err.message });
      if (err instanceof TaskNotAllowedError) return reply.status(403).send({ message: err.message });

      const message = err instanceof Error ? err.message : 'Unknown error';
      return reply.status(500).send({ message });
    }
  });

  // DELETE
  server.delete<{
    Params: { id: string };
    Headers: { 'owner-id'?: string };
  }>('/tasks/:id', async (request, reply) => {
    const ownerId = request.headers['owner-id'];
    const { id } = request.params;

    if (!ownerId) return reply.status(400).send({ message: 'ownerId required' });

    try {
      await deleteTask.execute({ id, ownerId });
      return reply.status(204).send();
    } catch (err: unknown) {
      if (err instanceof TaskNotFoundError) return reply.status(404).send({ message: err.message });
      if (err instanceof TaskNotAllowedError) return reply.status(403).send({ message: err.message });

      const message = err instanceof Error ? err.message : 'Unknown error';
      return reply.status(500).send({ message });
    }
  });
};
