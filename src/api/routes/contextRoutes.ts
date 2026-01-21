import { Router, Request, Response } from 'express';
import { ContextManager } from '../../services';
import { ConfigurationType } from '../../types';

export function createContextRoutes(contextManager: ContextManager): Router {
  const router = Router();

  // Resolve user context
  router.post('/resolve', async (req: Request, res: Response) => {
    try {
      const resolvedContext = await contextManager.resolveUserContext(req.body);
      res.json(resolvedContext);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  // Validate user context
  router.post('/validate', async (req: Request, res: Response) => {
    try {
      const validation = await contextManager.validateUserContext(req.body);
      res.json(validation);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  // Get configurations for user
  router.post('/configurations', async (req: Request, res: Response) => {
    try {
      const configurations = await contextManager.getConfigurationsForUser(req.body);
      res.json(configurations);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  // Get matching configurations by type
  router.post('/configurations/match', async (req: Request, res: Response) => {
    try {
      const { userContext, type } = req.body;
      const configurations = await contextManager.getMatchingConfigurations(
        userContext,
        type as ConfigurationType | undefined
      );
      res.json(configurations);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  // Get merged security configuration
  router.post('/configurations/security/merged', async (req: Request, res: Response) => {
    try {
      const config = await contextManager.getMergedSecurityConfiguration(req.body);
      res.json(config);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  // Get merged UI configuration
  router.post('/configurations/ui/merged', async (req: Request, res: Response) => {
    try {
      const config = await contextManager.getMergedUIConfiguration(req.body);
      res.json(config);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  return router;
}
