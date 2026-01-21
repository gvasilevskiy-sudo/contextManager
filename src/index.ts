import { ContextManager } from './services';
import { createServer } from './api/server';

const PORT = process.env.PORT || 3000;

async function main() {
  // Initialize the context manager
  const contextManager = new ContextManager();

  // Create and start the server
  const app = createServer(contextManager);

  app.listen(PORT, () => {
    console.log(`Business Context Manager API running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log('\nAvailable endpoints:');
    console.log('  - POST   /api/departments');
    console.log('  - GET    /api/departments');
    console.log('  - GET    /api/departments/:id');
    console.log('  - PUT    /api/departments/:id');
    console.log('  - DELETE /api/departments/:id');
    console.log('');
    console.log('  - POST   /api/pillars');
    console.log('  - GET    /api/pillars');
    console.log('  - GET    /api/pillars/:id');
    console.log('  - PUT    /api/pillars/:id');
    console.log('  - DELETE /api/pillars/:id');
    console.log('');
    console.log('  - POST   /api/teams');
    console.log('  - GET    /api/teams');
    console.log('  - GET    /api/teams/:id');
    console.log('  - PUT    /api/teams/:id');
    console.log('  - DELETE /api/teams/:id');
    console.log('');
    console.log('  - POST   /api/lobs');
    console.log('  - GET    /api/lobs');
    console.log('  - GET    /api/lobs/:id');
    console.log('  - PUT    /api/lobs/:id');
    console.log('  - DELETE /api/lobs/:id');
    console.log('');
    console.log('  - POST   /api/configurations');
    console.log('  - GET    /api/configurations');
    console.log('  - GET    /api/configurations/:id');
    console.log('  - PUT    /api/configurations/:id');
    console.log('  - DELETE /api/configurations/:id');
    console.log('');
    console.log('  - POST   /api/context/resolve');
    console.log('  - POST   /api/context/validate');
    console.log('  - POST   /api/context/configurations');
    console.log('  - POST   /api/context/configurations/match');
    console.log('  - POST   /api/context/configurations/security/merged');
    console.log('  - POST   /api/context/configurations/ui/merged');
  });
}

main().catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

export { ContextManager } from './services';
export * from './types';
