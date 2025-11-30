import { TaskError } from "../task-error.js";

export class TaskNotFoundError extends TaskError {
	constructor(id: string) {
    const message = `Task with id ${id} not found`;

		super(message, 400);
    
  }

}
