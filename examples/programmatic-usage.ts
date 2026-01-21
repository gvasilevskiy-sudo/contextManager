/**
 * Programmatic usage examples for Business Context Manager
 */

import { ContextManager } from '../src/services';
import { LineOfBusinessType, ConfigurationType } from '../src/types';

/**
 * Example 1: Basic setup and context resolution
 */
async function example1_BasicSetup() {
  console.log('\n=== Example 1: Basic Setup ===\n');

  const contextManager = new ContextManager();

  // Create a simple organizational structure
  const salesDept = await contextManager.createDepartment({
    name: 'Sales',
    code: 'SALES'
  });

  const team = await contextManager.createTeam({
    name: 'Enterprise Sales',
    code: 'ENT-SALES',
    departmentId: salesDept.id
  });

  // Create a user context
  const userContext = {
    userId: 'alice@example.com',
    teamId: team.id
  };

  // Resolve the context
  const resolved = await contextManager.resolveUserContext(userContext);
  console.log('Resolved context:');
  console.log(`  User: ${resolved.userContext.userId}`);
  console.log(`  Department: ${resolved.department?.name}`);
  console.log(`  Team: ${resolved.team?.name}`);
}

/**
 * Example 2: Multi-level LOB hierarchy
 */
async function example2_LOBHierarchy() {
  console.log('\n=== Example 2: LOB Hierarchy ===\n');

  const contextManager = new ContextManager();

  // Create major LOB
  const commercialBanking = await contextManager.createLineOfBusiness({
    name: 'Commercial Banking',
    type: LineOfBusinessType.MAJOR,
    description: 'Business and commercial banking services'
  });

  // Create minor LOBs under commercial banking
  const smallBusiness = await contextManager.createLineOfBusiness({
    name: 'Small Business',
    type: LineOfBusinessType.MINOR,
    parentId: commercialBanking.id,
    description: 'Small business banking'
  });

  const corporateBanking = await contextManager.createLineOfBusiness({
    name: 'Corporate Banking',
    type: LineOfBusinessType.MINOR,
    parentId: commercialBanking.id,
    description: 'Large corporate banking'
  });

  // Get all minor LOBs under commercial banking
  const minorLOBs = await contextManager.getMinorLOBsByParent(commercialBanking.id);
  console.log(`Commercial Banking has ${minorLOBs.length} minor LOBs:`);
  minorLOBs.forEach(lob => console.log(`  - ${lob.name}`));
}

/**
 * Example 3: Complex configuration matching
 */
async function example3_ConfigurationMatching() {
  console.log('\n=== Example 3: Configuration Matching ===\n');

  const contextManager = new ContextManager();

  // Setup
  const engineeringDept = await contextManager.createDepartment({
    name: 'Engineering',
    code: 'ENG'
  });

  const finDept = await contextManager.createDepartment({
    name: 'Finance',
    code: 'FIN'
  });

  // Base configuration - applies to everyone
  await contextManager.createConfiguration({
    name: 'Base Security',
    type: ConfigurationType.SECURITY,
    priority: 10,
    enabled: true,
    criteria: {}, // Empty criteria = matches all
    data: {
      permissions: ['read'],
      roles: ['user'],
      accessLevel: 'READ'
    }
  });

  // Engineering-specific configuration
  await contextManager.createConfiguration({
    name: 'Engineering Security',
    type: ConfigurationType.SECURITY,
    priority: 50,
    enabled: true,
    criteria: {
      departmentIds: [engineeringDept.id]
    },
    data: {
      permissions: ['read', 'write', 'deploy'],
      roles: ['engineer'],
      accessLevel: 'ADMIN'
    }
  });

  // Finance-specific configuration
  await contextManager.createConfiguration({
    name: 'Finance Security',
    type: ConfigurationType.SECURITY,
    priority: 50,
    enabled: true,
    criteria: {
      departmentIds: [finDept.id]
    },
    data: {
      permissions: ['read', 'write', 'audit'],
      roles: ['finance_user'],
      accessLevel: 'WRITE'
    }
  });

  // Test engineer user
  const engineerContext = {
    userId: 'bob@example.com',
    departmentId: engineeringDept.id
  };

  const engineerSecurity = await contextManager.getMergedSecurityConfiguration(engineerContext);
  console.log('Engineer permissions:', engineerSecurity.permissions);
  console.log('Engineer roles:', engineerSecurity.roles);
  console.log('Engineer access level:', engineerSecurity.accessLevel);

  // Test finance user
  const financeContext = {
    userId: 'carol@example.com',
    departmentId: finDept.id
  };

  const financeSecurity = await contextManager.getMergedSecurityConfiguration(financeContext);
  console.log('\nFinance permissions:', financeSecurity.permissions);
  console.log('Finance roles:', financeSecurity.roles);
  console.log('Finance access level:', financeSecurity.accessLevel);
}

/**
 * Example 4: Service mapping based on LOB
 */
async function example4_ServiceMapping() {
  console.log('\n=== Example 4: Service Mapping ===\n');

  const contextManager = new ContextManager();

  // Create LOBs
  const retailLOB = await contextManager.createLineOfBusiness({
    name: 'Retail',
    type: LineOfBusinessType.MAJOR
  });

  const investmentLOB = await contextManager.createLineOfBusiness({
    name: 'Investment',
    type: LineOfBusinessType.MAJOR
  });

  // Retail-specific services
  await contextManager.createConfiguration({
    name: 'Retail Services',
    type: ConfigurationType.SERVICE_MAPPING,
    priority: 100,
    enabled: true,
    criteria: {
      majorLOBIds: [retailLOB.id]
    },
    data: {
      services: [
        {
          serviceId: 'retail-accounts',
          serviceName: 'Retail Account Service',
          endpoint: 'https://api.example.com/retail/accounts',
          enabled: true,
          configuration: {
            apiKey: 'retail-key-123',
            timeout: 5000
          }
        },
        {
          serviceId: 'retail-payments',
          serviceName: 'Payment Service',
          endpoint: 'https://api.example.com/retail/payments',
          enabled: true
        }
      ]
    }
  });

  // Investment-specific services
  await contextManager.createConfiguration({
    name: 'Investment Services',
    type: ConfigurationType.SERVICE_MAPPING,
    priority: 100,
    enabled: true,
    criteria: {
      majorLOBIds: [investmentLOB.id]
    },
    data: {
      services: [
        {
          serviceId: 'portfolio-mgmt',
          serviceName: 'Portfolio Management',
          endpoint: 'https://api.example.com/invest/portfolio',
          enabled: true
        },
        {
          serviceId: 'market-data',
          serviceName: 'Market Data Service',
          endpoint: 'https://api.example.com/invest/market',
          enabled: true
        }
      ]
    }
  });

  // Get services for retail user
  const retailContext = {
    userId: 'dave@example.com',
    majorLOBId: retailLOB.id
  };

  const retailConfigs = await contextManager.getConfigurationsForUser(retailContext);
  console.log('Retail user has access to services:');
  retailConfigs.serviceMapping.forEach(config => {
    config.services.forEach(svc => {
      console.log(`  - ${svc.serviceName} (${svc.endpoint})`);
    });
  });

  // Get services for investment user
  const investContext = {
    userId: 'eve@example.com',
    majorLOBId: investmentLOB.id
  };

  const investConfigs = await contextManager.getConfigurationsForUser(investContext);
  console.log('\nInvestment user has access to services:');
  investConfigs.serviceMapping.forEach(config => {
    config.services.forEach(svc => {
      console.log(`  - ${svc.serviceName} (${svc.endpoint})`);
    });
  });
}

/**
 * Example 5: UI customization by team
 */
async function example5_UICustomization() {
  console.log('\n=== Example 5: UI Customization ===\n');

  const contextManager = new ContextManager();

  // Create teams
  const dept = await contextManager.createDepartment({
    name: 'Product',
    code: 'PROD'
  });

  const designTeam = await contextManager.createTeam({
    name: 'Design Team',
    code: 'DESIGN',
    departmentId: dept.id
  });

  const devTeam = await contextManager.createTeam({
    name: 'Development Team',
    code: 'DEV',
    departmentId: dept.id
  });

  // Design team UI
  await contextManager.createConfiguration({
    name: 'Design Team UI',
    type: ConfigurationType.UI_VARIATION,
    priority: 100,
    enabled: true,
    criteria: {
      teamIds: [designTeam.id]
    },
    data: {
      theme: 'creative',
      layout: 'visual',
      features: {
        colorPicker: true,
        fontLibrary: true,
        designSystem: true,
        componentPreview: true
      },
      components: {
        dashboard: 'design-dashboard',
        toolbar: 'design-toolbar'
      }
    }
  });

  // Dev team UI
  await contextManager.createConfiguration({
    name: 'Developer UI',
    type: ConfigurationType.UI_VARIATION,
    priority: 100,
    enabled: true,
    criteria: {
      teamIds: [devTeam.id]
    },
    data: {
      theme: 'dark',
      layout: 'code-focused',
      features: {
        codeEditor: true,
        terminalAccess: true,
        debugger: true,
        apiExplorer: true
      },
      components: {
        dashboard: 'dev-dashboard',
        sidebar: 'code-nav'
      }
    }
  });

  // Get UI for designer
  const designerUI = await contextManager.getMergedUIConfiguration({
    userId: 'frank@example.com',
    teamId: designTeam.id
  });
  console.log('Designer UI:');
  console.log(`  Theme: ${designerUI.theme}`);
  console.log(`  Features: ${Object.keys(designerUI.features).join(', ')}`);

  // Get UI for developer
  const devUI = await contextManager.getMergedUIConfiguration({
    userId: 'grace@example.com',
    teamId: devTeam.id
  });
  console.log('\nDeveloper UI:');
  console.log(`  Theme: ${devUI.theme}`);
  console.log(`  Features: ${Object.keys(devUI.features).join(', ')}`);
}

/**
 * Example 6: Business rules validation
 */
async function example6_BusinessRules() {
  console.log('\n=== Example 6: Business Rules ===\n');

  const contextManager = new ContextManager();

  const lendingLOB = await contextManager.createLineOfBusiness({
    name: 'Lending',
    type: LineOfBusinessType.MAJOR
  });

  // Lending business rules
  await contextManager.createConfiguration({
    name: 'Lending Approval Rules',
    type: ConfigurationType.BUSINESS_RULES,
    priority: 100,
    enabled: true,
    criteria: {
      majorLOBIds: [lendingLOB.id]
    },
    data: {
      rules: [
        {
          ruleId: 'min-credit-score',
          ruleName: 'Minimum Credit Score',
          condition: 'applicant.creditScore >= 620',
          action: 'proceed',
          priority: 100,
          enabled: true
        },
        {
          ruleId: 'debt-to-income',
          ruleName: 'Debt to Income Ratio',
          condition: 'applicant.debtToIncome <= 0.43',
          action: 'proceed',
          priority: 90,
          enabled: true
        },
        {
          ruleId: 'employment-check',
          ruleName: 'Employment Verification',
          condition: 'applicant.employmentYears >= 2',
          action: 'proceed',
          priority: 80,
          enabled: true
        },
        {
          ruleId: 'manual-review',
          ruleName: 'Manual Review Required',
          condition: 'application.amount > 500000',
          action: 'manual_review',
          priority: 200,
          enabled: true
        }
      ],
      validators: {
        minCreditScore: 620,
        maxDebtToIncome: 0.43,
        minEmploymentYears: 2
      }
    }
  });

  // Get rules for lending officer
  const configs = await contextManager.getConfigurationsForUser({
    userId: 'helen@example.com',
    majorLOBId: lendingLOB.id
  });

  console.log('Lending business rules:');
  configs.businessRules.forEach(config => {
    console.log(`\n  ${config.rules.length} rules defined:`);
    config.rules
      .sort((a, b) => b.priority - a.priority)
      .forEach(rule => {
        console.log(`    [${rule.priority}] ${rule.ruleName}: ${rule.condition} → ${rule.action}`);
      });
  });
}

/**
 * Run all examples
 */
async function runAllExamples() {
  try {
    await example1_BasicSetup();
    await example2_LOBHierarchy();
    await example3_ConfigurationMatching();
    await example4_ServiceMapping();
    await example5_UICustomization();
    await example6_BusinessRules();

    console.log('\n=== All Examples Completed ===\n');
  } catch (error) {
    console.error('Error running examples:', error);
  }
}

// Run examples
if (require.main === module) {
  runAllExamples();
}

export {
  example1_BasicSetup,
  example2_LOBHierarchy,
  example3_ConfigurationMatching,
  example4_ServiceMapping,
  example5_UICustomization,
  example6_BusinessRules
};
