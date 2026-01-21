import { Router, Request, Response } from 'express';
import { ContextManager } from '../../services';

export function createPillarRoutes(contextManager: ContextManager): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response) => {
    try {
      const pillar = await contextManager.createPillar(req.body);
      res.status(201).json(pillar);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  router.get('/', async (req: Request, res: Response) => {
    try {
      const pillars = await contextManager.getAllPillars();
      res.json(pillars);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const pillar = await contextManager.getPillar(req.params.id);
      if (!pillar) {
        return res.status(404).json({ error: 'Pillar not found' });
      }
      res.json(pillar);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const pillar = await contextManager.updatePillar(req.params.id, req.body);
      if (!pillar) {
        return res.status(404).json({ error: 'Pillar not found' });
      }
      res.json(pillar);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const deleted = await contextManager.deletePillar(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Pillar not found' });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  return router;
}
