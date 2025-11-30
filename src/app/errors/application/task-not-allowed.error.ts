import { AppError } from '../app-error.js';

export class TaskNotAllowedError extends AppError {
    constructor() {
    const message = `You are not allowed to access this task`;

        super(message, 400);
    
  }

}
