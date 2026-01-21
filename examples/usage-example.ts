/**
 * Example usage of Business Context Manager
 */

import { ContextManager } from '../src/services';
import { LineOfBusinessType, ConfigurationType } from '../src/types';

async function runExample() {
  const contextManager = new ContextManager();

  console.log('=== Business Context Manager Example ===\n');

  // Step 1: Create organizational structure
  console.log('1. Creating organizational structure...');

  const engineeringDept = await contextManager.createDepartment({
    name: 'Engineering',
    code: 'ENG',
    description: 'Engineering Department'
  });

  const salesDept = await contextManager.createDepartment({
    name: 'Sales',
    code: 'SALES',
    description: 'Sales Department'
  });

  const techPillar = await contextManager.createPillar({
    name: 'Technology',
    code: 'TECH'
  });

  const productPillar = await contextManager.createPillar({
    name: 'Product',
    code: 'PROD'
  });

  const retailBankingLOB = await contextManager.createLineOfBusiness({
    name: 'Retail Banking',
    type: LineOfBusinessType.MAJOR,
    description: 'Retail banking services'
  });

  const creditCardsLOB = await contextManager.createLineOfBusiness({
    name: 'Credit Cards',
    type: LineOfBusinessType.MINOR,
    parentId: retailBankingLOB.id,
    description: 'Credit card products'
  });

  const mortgagesLOB = await contextManager.createLineOfBusiness({
    name: 'Mortgages',
    type: LineOfBusinessType.MINOR,
    parentId: retailBankingLOB.id,
    description: 'Mortgage products'
  });

  console.log(`  ✓ Created ${await contextManager.getAllDepartments().then(d => d.length)} departments`);
  console.log(`  ✓ Created ${await contextManager.getAllPillars().then(p => p.length)} pillars`);
  console.log(`  ✓ Created ${await contextManager.getAllLinesOfBusiness().then(l => l.length)} lines of business`);

  // Step 2: Create teams
  console.log('\n2. Creating teams...');

  const platformTeam = await contextManager.createTeam({
    name: 'Platform Team',
    code: 'PLATFORM',
    departmentId: engineeringDept.id,
    pillarId: techPillar.id,
    majorLOBId: retailBankingLOB.id
  });

  const creditCardTeam = await contextManager.createTeam({
    name: 'Credit Card Team',
    code: 'CC',
    departmentId: salesDept.id,
    pillarId: productPillar.id,
    majorLOBId: retailBankingLOB.id,
    minorLOBId: creditCardsLOB.id
  });

  console.log(`  ✓ Created ${await contextManager.getAllTeams().then(t => t.length)} teams`);

  // Step 3: Create configurations
  console.log('\n3. Creating configurations...');

  // Security configuration for engineering department
  await contextManager.createConfiguration({
    name: 'Engineering Security',
    type: ConfigurationType.SECURITY,
    priority: 100,
    enabled: true,
    criteria: {
      departmentIds: [engineeringDept.id]
    },
    data: {
      permissions: ['read', 'write', 'deploy', 'admin'],
      roles: ['engineer', 'admin'],
      accessLevel: 'ADMIN',
      restrictions: {
        ipWhitelist: ['10.0.0.0/8']
      }
    }
  });

  // Security configuration for sales department
  await contextManager.createConfiguration({
    name: 'Sales Security',
    type: ConfigurationType.SECURITY,
    priority: 80,
    enabled: true,
    criteria: {
      departmentIds: [salesDept.id]
    },
    data: {
      permissions: ['read', 'write'],
      roles: ['sales_user'],
      accessLevel: 'WRITE'
    }
  });

  // UI configuration for credit card team
  await contextManager.createConfiguration({
    name: 'Credit Card UI',
    type: ConfigurationType.UI_VARIATION,
    priority: 90,
    enabled: true,
    criteria: {
      minorLOBIds: [creditCardsLOB.id]
    },
    data: {
      theme: 'credit-card-theme',
      features: {
        creditScoreWidget: true,
        rewardsCalculator: true,
        paymentScheduler: true
      },
      components: {
        dashboard: 'credit-card-dashboard',
        header: 'cc-header'
      }
    }
  });

  // Service mapping for retail banking
  await contextManager.createConfiguration({
    name: 'Retail Banking Services',
    type: ConfigurationType.SERVICE_MAPPING,
    priority: 100,
    enabled: true,
    criteria: {
      majorLOBIds: [retailBankingLOB.id]
    },
    data: {
      services: [
        {
          serviceId: 'account-service',
          serviceName: 'Account Service',
          endpoint: 'https://api.bank.com/retail/accounts',
          enabled: true
        },
        {
          serviceId: 'transaction-service',
          serviceName: 'Transaction Service',
          endpoint: 'https://api.bank.com/retail/transactions',
          enabled: true
        }
      ]
    }
  });

  // Business rules for credit cards
  await contextManager.createConfiguration({
    name: 'Credit Card Business Rules',
    type: ConfigurationType.BUSINESS_RULES,
    priority: 100,
    enabled: true,
    criteria: {
      minorLOBIds: [creditCardsLOB.id]
    },
    data: {
      rules: [
        {
          ruleId: 'cc-limit-check',
          ruleName: 'Credit Limit Check',
          condition: 'transaction.amount <= account.creditLimit',
          action: 'approve',
          priority: 100,
          enabled: true
        },
        {
          ruleId: 'cc-fraud-check',
          ruleName: 'Fraud Detection',
          condition: 'transaction.riskScore > 0.8',
          action: 'flag_for_review',
          priority: 200,
          enabled: true
        }
      ]
    }
  });

  console.log(`  ✓ Created ${await contextManager.getAllConfigurations().then(c => c.length)} configurations`);

  // Step 4: Resolve context for different users
  console.log('\n4. Resolving user contexts...\n');

  // Engineer on platform team
  console.log('  User 1: Platform Team Engineer');
  const user1Context = {
    userId: 'user-001',
    teamId: platformTeam.id
  };

  const resolved1 = await contextManager.resolveUserContext(user1Context);
  console.log(`    Department: ${resolved1.department?.name}`);
  console.log(`    Pillar: ${resolved1.pillar?.name}`);
  console.log(`    Team: ${resolved1.team?.name}`);
  console.log(`    Major LOB: ${resolved1.majorLOB?.name}`);

  const configs1 = await contextManager.getConfigurationsForUser(user1Context);
  console.log(`    Security configs: ${configs1.security.length}`);
  console.log(`    Service mapping configs: ${configs1.serviceMapping.length}`);
  console.log(`    UI configs: ${configs1.uiVariation.length}`);
  console.log(`    Business rules configs: ${configs1.businessRules.length}`);

  const mergedSecurity1 = await contextManager.getMergedSecurityConfiguration(user1Context);
  console.log(`    Merged permissions: ${mergedSecurity1.permissions.join(', ')}`);
  console.log(`    Access level: ${mergedSecurity1.accessLevel}`);

  // Sales person on credit card team
  console.log('\n  User 2: Credit Card Team Sales');
  const user2Context = {
    userId: 'user-002',
    teamId: creditCardTeam.id
  };

  const resolved2 = await contextManager.resolveUserContext(user2Context);
  console.log(`    Department: ${resolved2.department?.name}`);
  console.log(`    Pillar: ${resolved2.pillar?.name}`);
  console.log(`    Team: ${resolved2.team?.name}`);
  console.log(`    Major LOB: ${resolved2.majorLOB?.name}`);
  console.log(`    Minor LOB: ${resolved2.minorLOB?.name}`);

  const configs2 = await contextManager.getConfigurationsForUser(user2Context);
  console.log(`    Security configs: ${configs2.security.length}`);
  console.log(`    Service mapping configs: ${configs2.serviceMapping.length}`);
  console.log(`    UI configs: ${configs2.uiVariation.length}`);
  console.log(`    Business rules configs: ${configs2.businessRules.length}`);

  const mergedUI2 = await contextManager.getMergedUIConfiguration(user2Context);
  console.log(`    UI Theme: ${mergedUI2.theme}`);
  console.log(`    UI Features: ${Object.keys(mergedUI2.features).join(', ')}`);

  // Step 5: Validate contexts
  console.log('\n5. Validating contexts...');

  const validation1 = await contextManager.validateUserContext(user1Context);
  console.log(`  User 1 context valid: ${validation1.valid}`);

  const invalidContext = {
    userId: 'user-003',
    departmentId: 'invalid-dept-id'
  };
  const validation2 = await contextManager.validateUserContext(invalidContext);
  console.log(`  Invalid context valid: ${validation2.valid}`);
  console.log(`  Errors: ${validation2.errors.join(', ')}`);

  console.log('\n=== Example Complete ===');
}

// Run the example
runExample().catch(console.error);
