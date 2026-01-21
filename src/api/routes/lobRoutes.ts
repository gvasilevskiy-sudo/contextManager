import { Router, Request, Response } from 'express';
import { ContextManager } from '../../services';

export function createLOBRoutes(contextManager: ContextManager): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response) => {
    try {
      const lob = await contextManager.createLineOfBusiness(req.body);
      res.status(201).json(lob);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  router.get('/', async (req: Request, res: Response) => {
    try {
      const { type, parentId } = req.query;

      if (type === 'MAJOR') {
        const lobs = await contextManager.getMajorLinesOfBusiness();
        return res.json(lobs);
      }

      if (type === 'MINOR') {
        const lobs = await contextManager.getMinorLinesOfBusiness();
        return res.json(lobs);
      }

      if (parentId) {
        const lobs = await contextManager.getMinorLOBsByParent(parentId as string);
        return res.json(lobs);
      }

      const lobs = await contextManager.getAllLinesOfBusiness();
      res.json(lobs);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const lob = await contextManager.getLineOfBusiness(req.params.id);
      if (!lob) {
        return res.status(404).json({ error: 'Line of Business not found' });
      }
      res.json(lob);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const lob = await contextManager.updateLineOfBusiness(req.params.id, req.body);
      if (!lob) {
        return res.status(404).json({ error: 'Line of Business not found' });
      }
      res.json(lob);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const deleted = await contextManager.deleteLineOfBusiness(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Line of Business not found' });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  return router;
}
