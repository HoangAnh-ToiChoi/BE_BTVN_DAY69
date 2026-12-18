import { Router } from 'express';

import { adminController as c } from '../controllers/admin.controller.js';
import { auth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { listUsersSchema, lockUserSchema } from '../validations/admin.validation.js';
import { idParam } from '../validations/project.validation.js';

export const adminRouter = Router();

adminRouter.use(auth, requireRole('ADMIN'));
adminRouter.get('/users', validate(listUsersSchema, 'query'), c.listUsers);
adminRouter.patch('/users/:id/lock', validate(idParam, 'params'), validate(lockUserSchema), c.setLocked);
adminRouter.get('/stats', c.stats);
