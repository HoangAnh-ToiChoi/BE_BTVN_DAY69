import type { Request, Response } from 'express';

import { projectService } from '../services/project.service.js';
import type { CreateProjectInput, IdParam, UpdateProjectInput } from '../validations/project.validation.js';

function projectId(req: Request) {
  return (req.valid.params as IdParam).id;
}

class ProjectController {
  async list(req: Request, res: Response) {
    return res.success(await projectService.list(req.user!.id));
  }

  async create(req: Request, res: Response) {
    return res.success(await projectService.create(req.user!.id, req.valid.body as CreateProjectInput), 201);
  }

  async update(req: Request, res: Response) {
    return res.success(await projectService.update(req.user!.id, projectId(req), req.valid.body as UpdateProjectInput));
  }

  async remove(req: Request, res: Response) {
    await projectService.remove(req.user!.id, projectId(req));
    return res.success({ id: projectId(req) });
  }

  async tasks(req: Request, res: Response) {
    return res.success(await projectService.taskTree(req.user!.id, projectId(req)));
  }
}

export const projectController = new ProjectController();
