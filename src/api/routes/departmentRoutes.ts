import { Router, Request, Response } from 'express';
import { ContextManager } from '../../services';

export function createDepartmentRoutes(contextManager: ContextManager): Router {
  const router = Router();

  // Create department
  router.post('/', async (req: Request, res: Response) => {
    try {
      const department = await contextManager.createDepartment(req.body);
      res.status(201).json(department);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  // Get all departments
  router.get('/', async (req: Request, res: Response) => {
    try {
      const departments = await contextManager.getAllDepartments();
      res.json(departments);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Get department by ID
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const department = await contextManager.getDepartment(req.params.id);
      if (!department) {
        return res.status(404).json({ error: 'Department not found' });
      }
      res.json(department);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Update department
  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const department = await contextManager.updateDepartment(req.params.id, req.body);
      if (!department) {
        return res.status(404).json({ error: 'Department not found' });
      }
      res.json(department);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  // Delete department
  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const deleted = await contextManager.deleteDepartment(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Department not found' });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  return router;
}
