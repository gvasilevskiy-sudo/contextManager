import { Router, Request, Response } from 'express';
import { ContextManager } from '../../services';
import { ConfigurationType } from '../../types';

export function createConfigurationRoutes(contextManager: ContextManager): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response) => {
    try {
      const config = await contextManager.createConfiguration(req.body);
      res.status(201).json(config);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  router.get('/', async (req: Request, res: Response) => {
    try {
      const { type } = req.query;

      if (type) {
        const configs = await contextManager.getConfigurationsByType(type as ConfigurationType);
        return res.json(configs);
      }

      const configs = await contextManager.getAllConfigurations();
      res.json(configs);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const config = await contextManager.getConfiguration(req.params.id);
      if (!config) {
        return res.status(404).json({ error: 'Configuration not found' });
      }
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const config = await contextManager.updateConfiguration(req.params.id, req.body);
      if (!config) {
        return res.status(404).json({ error: 'Configuration not found' });
      }
      res.json(config);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const deleted = await contextManager.deleteConfiguration(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Configuration not found' });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  return router;
}
