# Business Context Management Application

A comprehensive TypeScript/Node.js application for managing business contexts and filtering configurations based on organizational structure, departments, pillars, teams, and lines of business.

## Overview

This application allows you to:
- Define organizational structures (Departments, Pillars, Teams, Lines of Business)
- Create context-aware configurations for security, service mappings, UI variations, and business rules
- Resolve user contexts and automatically apply relevant configurations
- Filter and merge configurations based on user attributes

## Key Features

### 1. **Organizational Structure Management**
- **Departments**: Organizational departments where users work
- **Pillars**: Support pillars that users operate within
- **Teams**: Operational teams with relationships to departments, pillars, and LOBs
- **Lines of Business (LOB)**: Major and minor business lines with hierarchical relationships

### 2. **Configuration Types**
- **Security Configuration**: Permissions, roles, access levels, and restrictions
- **Service Mapping**: Available services and endpoints for different contexts
- **UI Variations**: Themes, features, and component configurations
- **Business Rules**: Context-specific rules, validators, and workflows

### 3. **Context Resolution**
- Automatic resolution of user context based on team membership
- Hierarchical context inheritance (team → department, pillar, LOB)
- Context validation to ensure data integrity

### 4. **Configuration Matching**
- Flexible criteria-based matching (ANY or ALL conditions)
- Priority-based configuration ordering
- Configuration merging for complex scenarios

## Architecture

```
src/
├── types/                  # TypeScript type definitions
├── repositories/           # Data access layer (in-memory, extensible to DB)
├── services/              # Business logic
│   ├── ContextManager.ts              # Main service facade
│   ├── ContextResolutionService.ts    # Context resolution logic
│   └── ConfigurationMatchingService.ts # Configuration matching logic
├── api/                   # REST API layer
│   ├── routes/           # API route handlers
│   └── server.ts         # Express server setup
└── index.ts              # Application entry point
```

## Installation

```bash
npm install
```

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

The server will start on port 3000 (configurable via PORT environment variable).

## API Endpoints

### Departments
- `POST /api/departments` - Create department
- `GET /api/departments` - List all departments
- `GET /api/departments/:id` - Get department by ID
- `PUT /api/departments/:id` - Update department
- `DELETE /api/departments/:id` - Delete department

### Pillars
- `POST /api/pillars` - Create pillar
- `GET /api/pillars` - List all pillars
- `GET /api/pillars/:id` - Get pillar by ID
- `PUT /api/pillars/:id` - Update pillar
- `DELETE /api/pillars/:id` - Delete pillar

### Teams
- `POST /api/teams` - Create team
- `GET /api/teams` - List all teams (supports ?departmentId and ?pillarId filters)
- `GET /api/teams/:id` - Get team by ID
- `PUT /api/teams/:id` - Update team
- `DELETE /api/teams/:id` - Delete team

### Lines of Business
- `POST /api/lobs` - Create line of business
- `GET /api/lobs` - List all LOBs (supports ?type=MAJOR|MINOR and ?parentId filters)
- `GET /api/lobs/:id` - Get LOB by ID
- `PUT /api/lobs/:id` - Update LOB
- `DELETE /api/lobs/:id` - Delete LOB

### Configurations
- `POST /api/configurations` - Create configuration
- `GET /api/configurations` - List all configurations (supports ?type filter)
- `GET /api/configurations/:id` - Get configuration by ID
- `PUT /api/configurations/:id` - Update configuration
- `DELETE /api/configurations/:id` - Delete configuration

### Context Resolution
- `POST /api/context/resolve` - Resolve user context to full entity details
- `POST /api/context/validate` - Validate user context
- `POST /api/context/configurations` - Get all configurations for user context
- `POST /api/context/configurations/match` - Get matching configurations by type
- `POST /api/context/configurations/security/merged` - Get merged security configuration
- `POST /api/context/configurations/ui/merged` - Get merged UI configuration

## Usage Examples

### 1. Create Organizational Structure

```bash
# Create a department
curl -X POST http://localhost:3000/api/departments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Engineering",
    "code": "ENG",
    "description": "Engineering Department"
  }'

# Create a pillar
curl -X POST http://localhost:3000/api/pillars \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Technology",
    "code": "TECH"
  }'

# Create a major LOB
curl -X POST http://localhost:3000/api/lobs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Retail Banking",
    "type": "MAJOR"
  }'

# Create a team
curl -X POST http://localhost:3000/api/teams \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Platform Team",
    "code": "PLATFORM",
    "departmentId": "<dept-id>",
    "pillarId": "<pillar-id>",
    "majorLOBId": "<lob-id>"
  }'
```

### 2. Create Configurations

```bash
# Create security configuration
curl -X POST http://localhost:3000/api/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Engineering Security",
    "type": "SECURITY",
    "priority": 100,
    "enabled": true,
    "criteria": {
      "departmentIds": ["<dept-id>"]
    },
    "data": {
      "permissions": ["read", "write", "deploy"],
      "roles": ["engineer", "admin"],
      "accessLevel": "ADMIN"
    }
  }'

# Create UI configuration
curl -X POST http://localhost:3000/api/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Custom Dashboard",
    "type": "UI_VARIATION",
    "priority": 90,
    "enabled": true,
    "criteria": {
      "teamIds": ["<team-id>"]
    },
    "data": {
      "theme": "dark",
      "features": {
        "advancedReporting": true,
        "realTimeMetrics": true
      },
      "components": {
        "dashboard": "advanced-dashboard"
      }
    }
  }'
```

### 3. Resolve User Context

```bash
# Resolve context
curl -X POST http://localhost:3000/api/context/resolve \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "teamId": "<team-id>"
  }'

# Get configurations for user
curl -X POST http://localhost:3000/api/context/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "teamId": "<team-id>"
  }'

# Get merged security configuration
curl -X POST http://localhost:3000/api/context/configurations/security/merged \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "departmentId": "<dept-id>"
  }'
```

## Programmatic Usage

```typescript
import { ContextManager, LineOfBusinessType, ConfigurationType } from 'business-context-manager';

const contextManager = new ContextManager();

// Create organizational structure
const dept = await contextManager.createDepartment({
  name: 'Engineering',
  code: 'ENG'
});

const team = await contextManager.createTeam({
  name: 'Platform Team',
  code: 'PLATFORM',
  departmentId: dept.id
});

// Create configuration
await contextManager.createConfiguration({
  name: 'Engineering Security',
  type: ConfigurationType.SECURITY,
  priority: 100,
  enabled: true,
  criteria: {
    departmentIds: [dept.id]
  },
  data: {
    permissions: ['read', 'write', 'deploy'],
    roles: ['engineer'],
    accessLevel: 'ADMIN'
  }
});

// Resolve user context
const userContext = {
  userId: 'user-123',
  teamId: team.id
};

const resolved = await contextManager.resolveUserContext(userContext);
const configs = await contextManager.getConfigurationsForUser(userContext);
const securityConfig = await contextManager.getMergedSecurityConfiguration(userContext);
```

## Testing

Run the test suite:

```bash
npm test
```

Run tests with coverage:

```bash
npm test -- --coverage
```

## Configuration Matching Logic

### Criteria Matching

Configurations support flexible matching criteria:

```typescript
{
  criteria: {
    departmentIds: ['dept-1', 'dept-2'],  // Match if user in these departments
    pillarIds: ['pillar-1'],               // Match if user in this pillar
    teamIds: ['team-1'],                   // Match if user in this team
    majorLOBIds: ['lob-1'],                // Match if user in this major LOB
    minorLOBIds: ['lob-2'],                // Match if user in this minor LOB
    matchAll: false                        // false = ANY match, true = ALL must match
  }
}
```

- `matchAll: false` (default): Configuration matches if ANY criterion is met
- `matchAll: true`: Configuration matches only if ALL criteria are met

### Priority-Based Resolution

When multiple configurations match:
1. All matching configurations are retrieved
2. Sorted by priority (highest first)
3. Can be merged or used individually based on configuration type

### Security Configuration Merging

Security configurations are merged by:
- **Permissions**: Union of all permissions
- **Roles**: Union of all roles
- **Access Level**: Highest level wins (NONE < READ < WRITE < ADMIN < SUPER_ADMIN)
- **Restrictions**: Merged with later configurations overriding earlier ones

### UI Configuration Merging

UI configurations are merged by:
- **Theme/Layout**: Latest (highest priority) wins
- **Features**: Merged, with higher priority overriding conflicts
- **Components**: Merged, with higher priority overriding conflicts

## Data Model

### Core Entities

```typescript
interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Pillar {
  id: string;
  name: string;
  code: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Team {
  id: string;
  name: string;
  code: string;
  departmentId?: string;
  pillarId?: string;
  majorLOBId?: string;
  minorLOBId?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface LineOfBusiness {
  id: string;
  name: string;
  type: 'MAJOR' | 'MINOR';
  parentId?: string;  // For minor LOBs
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### User Context

```typescript
interface UserContext {
  userId: string;
  departmentId?: string;
  pillarId?: string;
  teamId?: string;
  majorLOBId?: string;
  minorLOBId?: string;
  additionalAttributes?: Record<string, any>;
}
```

## Extensibility

### Database Integration

The current implementation uses in-memory storage. To integrate with a database:

1. Extend `BaseRepository` with your database client
2. Implement the same interface methods
3. Update the repository instantiation in `ContextManager`

Example:
```typescript
class PostgresDepartmentRepository extends BaseRepository<Department> {
  constructor(private db: PostgresClient) {
    super();
  }

  async create(item: Department): Promise<Department> {
    // Implement with Postgres
  }
  // ... other methods
}
```

### Custom Configuration Types

Add new configuration types:

```typescript
export enum ConfigurationType {
  SECURITY = 'SECURITY',
  SERVICE_MAPPING = 'SERVICE_MAPPING',
  UI_VARIATION = 'UI_VARIATION',
  BUSINESS_RULES = 'BUSINESS_RULES',
  CUSTOM_TYPE = 'CUSTOM_TYPE'  // Add your type
}

// Define the data structure
export interface CustomConfiguration {
  customField: string;
  customSettings: Record<string, any>;
}

// Use it
await contextManager.createConfiguration({
  type: ConfigurationType.CUSTOM_TYPE,
  data: {
    customField: 'value',
    customSettings: { ... }
  }
  // ... other fields
});
```

## License

MIT

## Contributing

Contributions are welcome! Please ensure all tests pass before submitting pull requests.
