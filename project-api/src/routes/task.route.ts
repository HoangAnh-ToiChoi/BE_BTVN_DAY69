import { Router } from 'express';

import { taskController as c } from '../controllers/task.controller.js';
import { auth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { idParam } from '../validations/project.validation.js';
import { completeTaskSchema, createTaskSchema, searchSchema, updateTaskSchema } from '../validations/task.validation.js';

export const taskRouter = Router();

taskRouter.use(auth);
// Các view khai báo trước /:id để không bị hiểu nhầm "today" là một id
taskRouter.get('/today', c.today);
taskRouter.get('/upcoming', c.upcoming);
taskRouter.get('/overdue', c.overdue);
taskRouter.get('/search', validate(searchSchema, 'query'), c.search);
taskRouter.post('/', validate(createTaskSchema), c.create);
taskRouter.patch('/:id', validate(idParam, 'params'), validate(updateTaskSchema), c.update);
taskRouter.patch('/:id/complete', validate(idParam, 'params'), validate(completeTaskSchema), c.complete);
taskRouter.delete('/:id', validate(idParam, 'params'), c.remove);
