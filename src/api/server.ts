import express, { Application, Request, Response } from 'express';
import { ContextManager } from '../services';
import {
  createDepartmentRoutes,
  createPillarRoutes,
  createTeamRoutes,
  createLOBRoutes,
  createConfigurationRoutes,
  createContextRoutes
} from './routes';

export function createServer(contextManager: ContextManager): Application {
  const app = express();

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check
  app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API routes
  app.use('/api/departments', createDepartmentRoutes(contextManager));
  app.use('/api/pillars', createPillarRoutes(contextManager));
  app.use('/api/teams', createTeamRoutes(contextManager));
  app.use('/api/lobs', createLOBRoutes(contextManager));
  app.use('/api/configurations', createConfigurationRoutes(contextManager));
  app.use('/api/context', createContextRoutes(contextManager));

  // 404 handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Error handler
  app.use((err: Error, req: Request, res: Response, next: any) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
