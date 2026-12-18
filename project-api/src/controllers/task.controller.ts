import type { Request, Response } from 'express';

import { taskService } from '../services/task.service.js';
import { taskViewService } from '../services/taskView.service.js';
import type { IdParam } from '../validations/project.validation.js';
import type { CompleteTaskInput, CreateTaskInput, SearchInput, UpdateTaskInput } from '../validations/task.validation.js';

function taskId(req: Request) {
  return (req.valid.params as IdParam).id;
}

class TaskController {
  async create(req: Request, res: Response) {
    return res.success(await taskService.create(req.user!.id, req.valid.body as CreateTaskInput, req.tz), 201);
  }

  async update(req: Request, res: Response) {
    return res.success(await taskService.update(req.user!.id, taskId(req), req.valid.body as UpdateTaskInput, req.tz));
  }

  async complete(req: Request, res: Response) {
    const { isCompleted } = req.valid.body as CompleteTaskInput;
    return res.success(await taskService.setCompleted(req.user!.id, taskId(req), isCompleted));
  }

  async remove(req: Request, res: Response) {
    return res.success(await taskService.remove(req.user!.id, taskId(req)));
  }

  async today(req: Request, res: Response) {
    return res.success(await taskViewService.today(req.user!.id, req.tz));
  }

  async upcoming(req: Request, res: Response) {
    return res.success(await taskViewService.upcoming(req.user!.id, req.tz));
  }

  async overdue(req: Request, res: Response) {
    return res.success(await taskViewService.overdue(req.user!.id, req.tz));
  }

  async search(req: Request, res: Response) {
    return res.success(await taskViewService.search(req.user!.id, (req.valid.query as SearchInput).q));
  }
}

export const taskController = new TaskController();
