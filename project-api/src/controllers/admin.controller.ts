import type { Request, Response } from 'express';

import { adminService } from '../services/admin.service.js';
import type { ListUsersInput, LockUserInput } from '../validations/admin.validation.js';
import type { IdParam } from '../validations/project.validation.js';

class AdminController {
  async listUsers(req: Request, res: Response) {
    return res.success(await adminService.listUsers(req.valid.query as ListUsersInput));
  }

  async setLocked(req: Request, res: Response) {
    const { id } = req.valid.params as IdParam;
    const { isLocked } = req.valid.body as LockUserInput;
    return res.success(await adminService.setLocked(req.user!.id, id, isLocked));
  }

  async stats(req: Request, res: Response) {
    return res.success(await adminService.stats(req.tz));
  }
}

export const adminController = new AdminController();
