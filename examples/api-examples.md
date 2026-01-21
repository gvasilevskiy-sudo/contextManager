# API Usage Examples

This document provides comprehensive examples of using the Business Context Manager API.

## Setup Example Data

First, let's create a complete organizational structure:

### 1. Create Departments

```bash
# Engineering Department
curl -X POST http://localhost:3000/api/departments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Engineering",
    "code": "ENG",
    "description": "Product Engineering"
  }'
# Response: {"id": "dept-eng-001", "name": "Engineering", ...}

# Sales Department
curl -X POST http://localhost:3000/api/departments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sales",
    "code": "SALES",
    "description": "Sales and Business Development"
  }'
# Response: {"id": "dept-sales-001", ...}
```

### 2. Create Pillars

```bash
# Technology Pillar
curl -X POST http://localhost:3000/api/pillars \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Technology",
    "code": "TECH",
    "description": "Technology infrastructure and platforms"
  }'
# Response: {"id": "pillar-tech-001", ...}

# Product Pillar
curl -X POST http://localhost:3000/api/pillars \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Product",
    "code": "PROD",
    "description": "Product development and management"
  }'
# Response: {"id": "pillar-prod-001", ...}
```

### 3. Create Lines of Business

```bash
# Major LOB: Retail Banking
curl -X POST http://localhost:3000/api/lobs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Retail Banking",
    "type": "MAJOR",
    "description": "Individual customer banking services"
  }'
# Response: {"id": "lob-retail-001", "type": "MAJOR", ...}

# Minor LOB: Credit Cards (under Retail Banking)
curl -X POST http://localhost:3000/api/lobs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Credit Cards",
    "type": "MINOR",
    "parentId": "lob-retail-001",
    "description": "Credit card products and services"
  }'
# Response: {"id": "lob-cc-001", "type": "MINOR", "parentId": "lob-retail-001", ...}

# Minor LOB: Mortgages (under Retail Banking)
curl -X POST http://localhost:3000/api/lobs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mortgages",
    "type": "MINOR",
    "parentId": "lob-retail-001",
    "description": "Home mortgage products"
  }'
# Response: {"id": "lob-mort-001", ...}
```

### 4. Create Teams

```bash
# Platform Engineering Team
curl -X POST http://localhost:3000/api/teams \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Platform Team",
    "code": "PLATFORM",
    "departmentId": "dept-eng-001",
    "pillarId": "pillar-tech-001",
    "majorLOBId": "lob-retail-001",
    "description": "Core platform engineering"
  }'
# Response: {"id": "team-platform-001", ...}

# Credit Card Sales Team
curl -X POST http://localhost:3000/api/teams \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Credit Card Team",
    "code": "CC-TEAM",
    "departmentId": "dept-sales-001",
    "pillarId": "pillar-prod-001",
    "majorLOBId": "lob-retail-001",
    "minorLOBId": "lob-cc-001",
    "description": "Credit card sales and support"
  }'
# Response: {"id": "team-cc-001", ...}
```

## Configuration Examples

### Security Configuration

```bash
# Admin-level security for engineering
curl -X POST http://localhost:3000/api/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Engineering Full Access",
    "type": "SECURITY",
    "priority": 100,
    "enabled": true,
    "description": "Full system access for engineers",
    "criteria": {
      "departmentIds": ["dept-eng-001"],
      "matchAll": false
    },
    "data": {
      "permissions": ["read", "write", "delete", "deploy", "admin"],
      "roles": ["engineer", "admin", "deployer"],
      "accessLevel": "ADMIN",
      "restrictions": {
        "ipWhitelist": ["10.0.0.0/8", "172.16.0.0/12"],
        "mfaRequired": true
      }
    }
  }'

# Limited access for sales
curl -X POST http://localhost:3000/api/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sales Standard Access",
    "type": "SECURITY",
    "priority": 80,
    "enabled": true,
    "criteria": {
      "departmentIds": ["dept-sales-001"]
    },
    "data": {
      "permissions": ["read", "write"],
      "roles": ["sales_user"],
      "accessLevel": "WRITE",
      "restrictions": {
        "mfaRequired": false
      }
    }
  }'

# Credit card team specific permissions
curl -X POST http://localhost:3000/api/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Credit Card Team Permissions",
    "type": "SECURITY",
    "priority": 90,
    "enabled": true,
    "criteria": {
      "teamIds": ["team-cc-001"]
    },
    "data": {
      "permissions": ["read", "write", "credit_approval"],
      "roles": ["cc_specialist"],
      "accessLevel": "WRITE",
      "restrictions": {
        "creditCheckEnabled": true
      }
    }
  }'
```

### Service Mapping Configuration

```bash
# Retail banking service endpoints
curl -X POST http://localhost:3000/api/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Retail Banking Services",
    "type": "SERVICE_MAPPING",
    "priority": 100,
    "enabled": true,
    "criteria": {
      "majorLOBIds": ["lob-retail-001"]
    },
    "data": {
      "services": [
        {
          "serviceId": "account-service",
          "serviceName": "Account Management",
          "endpoint": "https://api.example.com/retail/accounts",
          "enabled": true,
          "configuration": {
            "timeout": 5000,
            "retries": 3
          }
        },
        {
          "serviceId": "transaction-service",
          "serviceName": "Transaction Processing",
          "endpoint": "https://api.example.com/retail/transactions",
          "enabled": true,
          "configuration": {
            "timeout": 10000,
            "retries": 5
          }
        }
      ]
    }
  }'

# Credit card specific services
curl -X POST http://localhost:3000/api/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Credit Card Services",
    "type": "SERVICE_MAPPING",
    "priority": 110,
    "enabled": true,
    "criteria": {
      "minorLOBIds": ["lob-cc-001"]
    },
    "data": {
      "services": [
        {
          "serviceId": "credit-check-service",
          "serviceName": "Credit Score Check",
          "endpoint": "https://api.example.com/credit/check",
          "enabled": true
        },
        {
          "serviceId": "rewards-service",
          "serviceName": "Rewards Calculator",
          "endpoint": "https://api.example.com/credit/rewards",
          "enabled": true
        }
      ]
    }
  }'
```

### UI Variation Configuration

```bash
# Engineering dark theme with advanced features
curl -X POST http://localhost:3000/api/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Engineering Advanced UI",
    "type": "UI_VARIATION",
    "priority": 100,
    "enabled": true,
    "criteria": {
      "departmentIds": ["dept-eng-001"]
    },
    "data": {
      "theme": "dark",
      "layout": "advanced",
      "features": {
        "developerTools": true,
        "systemMetrics": true,
        "logViewer": true,
        "apiConsole": true,
        "deploymentDashboard": true
      },
      "components": {
        "dashboard": "engineering-dashboard",
        "header": "advanced-header",
        "sidebar": "full-sidebar"
      }
    }
  }'

# Credit card team UI with customer focus
curl -X POST http://localhost:3000/api/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Credit Card Team UI",
    "type": "UI_VARIATION",
    "priority": 95,
    "enabled": true,
    "criteria": {
      "minorLOBIds": ["lob-cc-001"]
    },
    "data": {
      "theme": "light",
      "layout": "customer-focused",
      "features": {
        "creditScoreWidget": true,
        "rewardsCalculator": true,
        "applicationTracker": true,
        "customerHistory": true
      },
      "components": {
        "dashboard": "cc-dashboard",
        "header": "cc-header",
        "widgets": {
          "creditScore": "enhanced-credit-widget",
          "rewards": "rewards-calculator-widget"
        }
      }
    }
  }'
```

### Business Rules Configuration

```bash
# Credit card approval rules
curl -X POST http://localhost:3000/api/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Credit Card Business Rules",
    "type": "BUSINESS_RULES",
    "priority": 100,
    "enabled": true,
    "criteria": {
      "minorLOBIds": ["lob-cc-001"]
    },
    "data": {
      "rules": [
        {
          "ruleId": "cc-credit-limit",
          "ruleName": "Credit Limit Check",
          "condition": "applicant.creditScore >= 650 && applicant.income >= 30000",
          "action": "auto_approve",
          "priority": 100,
          "enabled": true
        },
        {
          "ruleId": "cc-fraud-detection",
          "ruleName": "Fraud Risk Assessment",
          "condition": "transaction.riskScore > 0.75",
          "action": "flag_for_review",
          "priority": 200,
          "enabled": true
        },
        {
          "ruleId": "cc-spending-limit",
          "ruleName": "Transaction Limit",
          "condition": "transaction.amount <= account.creditLimit * 0.9",
          "action": "approve",
          "priority": 150,
          "enabled": true
        }
      ],
      "validators": {
        "minCreditScore": 600,
        "minIncome": 25000,
        "maxDebtRatio": 0.4
      }
    }
  }'
```

## Context Resolution Examples

### Resolve Complete User Context

```bash
curl -X POST http://localhost:3000/api/context/resolve \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-john-001",
    "teamId": "team-platform-001"
  }'

# Response:
{
  "userContext": {
    "userId": "user-john-001",
    "teamId": "team-platform-001",
    "departmentId": "dept-eng-001",
    "pillarId": "pillar-tech-001",
    "majorLOBId": "lob-retail-001"
  },
  "department": {
    "id": "dept-eng-001",
    "name": "Engineering",
    "code": "ENG",
    ...
  },
  "pillar": {
    "id": "pillar-tech-001",
    "name": "Technology",
    ...
  },
  "team": {
    "id": "team-platform-001",
    "name": "Platform Team",
    ...
  },
  "majorLOB": {
    "id": "lob-retail-001",
    "name": "Retail Banking",
    ...
  }
}
```

### Validate User Context

```bash
curl -X POST http://localhost:3000/api/context/validate \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-jane-002",
    "departmentId": "dept-sales-001",
    "teamId": "team-cc-001"
  }'

# Response:
{
  "valid": true,
  "errors": []
}
```

### Get All Configurations for User

```bash
curl -X POST http://localhost:3000/api/context/configurations \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-sarah-003",
    "teamId": "team-cc-001"
  }'

# Response:
{
  "security": [
    {
      "permissions": ["read", "write", "credit_approval"],
      "roles": ["cc_specialist"],
      "accessLevel": "WRITE",
      ...
    }
  ],
  "serviceMapping": [
    {
      "services": [
        {
          "serviceId": "credit-check-service",
          "serviceName": "Credit Score Check",
          ...
        }
      ]
    }
  ],
  "uiVariation": [
    {
      "theme": "light",
      "features": {
        "creditScoreWidget": true,
        ...
      }
    }
  ],
  "businessRules": [
    {
      "rules": [
        {
          "ruleId": "cc-credit-limit",
          ...
        }
      ]
    }
  ]
}
```

### Get Merged Security Configuration

```bash
curl -X POST http://localhost:3000/api/context/configurations/security/merged \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-mike-004",
    "departmentId": "dept-eng-001",
    "teamId": "team-platform-001"
  }'

# Response:
{
  "permissions": ["read", "write", "delete", "deploy", "admin"],
  "roles": ["engineer", "admin", "deployer"],
  "accessLevel": "ADMIN",
  "restrictions": {
    "ipWhitelist": ["10.0.0.0/8", "172.16.0.0/12"],
    "mfaRequired": true
  }
}
```

### Get Merged UI Configuration

```bash
curl -X POST http://localhost:3000/api/context/configurations/ui/merged \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-lisa-005",
    "teamId": "team-cc-001"
  }'

# Response:
{
  "theme": "light",
  "layout": "customer-focused",
  "features": {
    "creditScoreWidget": true,
    "rewardsCalculator": true,
    "applicationTracker": true,
    "customerHistory": true
  },
  "components": {
    "dashboard": "cc-dashboard",
    "header": "cc-header",
    "widgets": {
      "creditScore": "enhanced-credit-widget",
      "rewards": "rewards-calculator-widget"
    }
  }
}
```

## Query Examples

### List Teams by Department

```bash
curl http://localhost:3000/api/teams?departmentId=dept-eng-001
```

### List Minor LOBs by Parent

```bash
curl http://localhost:3000/api/lobs?parentId=lob-retail-001
```

### List Configurations by Type

```bash
curl http://localhost:3000/api/configurations?type=SECURITY
curl http://localhost:3000/api/configurations?type=UI_VARIATION
```

## Update and Delete Examples

### Update Configuration

```bash
curl -X PUT http://localhost:3000/api/configurations/config-001 \
  -H "Content-Type: application/json" \
  -d '{
    "enabled": false,
    "description": "Temporarily disabled"
  }'
```

### Delete Department

```bash
curl -X DELETE http://localhost:3000/api/departments/dept-temp-001
```

## Health Check

```bash
curl http://localhost:3000/health

# Response:
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```
