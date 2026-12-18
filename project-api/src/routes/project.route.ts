import { Router } from 'express';

import { projectController as c } from '../controllers/project.controller.js';
import { auth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createProjectSchema, idParam, updateProjectSchema } from '../validations/project.validation.js';

export const projectRouter = Router();

projectRouter.use(auth);
projectRouter.get('/', c.list);
projectRouter.post('/', validate(createProjectSchema), c.create);
projectRouter.patch('/:id', validate(idParam, 'params'), validate(updateProjectSchema), c.update);
projectRouter.delete('/:id', validate(idParam, 'params'), c.remove);
projectRouter.get('/:id/tasks', validate(idParam, 'params'), c.tasks);
