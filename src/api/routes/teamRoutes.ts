import { Router, Request, Response } from 'express';
import { ContextManager } from '../../services';

export function createTeamRoutes(contextManager: ContextManager): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response) => {
    try {
      const team = await contextManager.createTeam(req.body);
      res.status(201).json(team);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  router.get('/', async (req: Request, res: Response) => {
    try {
      const { departmentId, pillarId } = req.query;

      if (departmentId) {
        const teams = await contextManager.getTeamsByDepartment(departmentId as string);
        return res.json(teams);
      }

      if (pillarId) {
        const teams = await contextManager.getTeamsByPillar(pillarId as string);
        return res.json(teams);
      }

      const teams = await contextManager.getAllTeams();
      res.json(teams);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const team = await contextManager.getTeam(req.params.id);
      if (!team) {
        return res.status(404).json({ error: 'Team not found' });
      }
      res.json(team);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const team = await contextManager.updateTeam(req.params.id, req.body);
      if (!team) {
        return res.status(404).json({ error: 'Team not found' });
      }
      res.json(team);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const deleted = await contextManager.deleteTeam(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Team not found' });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  return router;
}
