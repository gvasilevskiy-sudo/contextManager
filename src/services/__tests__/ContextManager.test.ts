import { ContextManager } from '../ContextManager';
import { LineOfBusinessType, ConfigurationType } from '../../types';

describe('ContextManager', () => {
  let contextManager: ContextManager;

  beforeEach(() => {
    contextManager = new ContextManager();
  });

  describe('Department Management', () => {
    it('should create a department', async () => {
      const dept = await contextManager.createDepartment({
        name: 'Engineering',
        code: 'ENG',
        description: 'Engineering Department'
      });

      expect(dept).toHaveProperty('id');
      expect(dept.name).toBe('Engineering');
      expect(dept.code).toBe('ENG');
      expect(dept).toHaveProperty('createdAt');
      expect(dept).toHaveProperty('updatedAt');
    });

    it('should get department by id', async () => {
      const created = await contextManager.createDepartment({
        name: 'Sales',
        code: 'SALES'
      });

      const found = await contextManager.getDepartment(created.id);
      expect(found).toEqual(created);
    });

    it('should list all departments', async () => {
      await contextManager.createDepartment({ name: 'Dept1', code: 'D1' });
      await contextManager.createDepartment({ name: 'Dept2', code: 'D2' });

      const departments = await contextManager.getAllDepartments();
      expect(departments).toHaveLength(2);
    });

    it('should update department', async () => {
      const dept = await contextManager.createDepartment({
        name: 'IT',
        code: 'IT'
      });

      const updated = await contextManager.updateDepartment(dept.id, {
        description: 'Information Technology'
      });

      expect(updated?.description).toBe('Information Technology');
      expect(updated?.name).toBe('IT');
    });

    it('should delete department', async () => {
      const dept = await contextManager.createDepartment({
        name: 'Temp',
        code: 'TMP'
      });

      const deleted = await contextManager.deleteDepartment(dept.id);
      expect(deleted).toBe(true);

      const found = await contextManager.getDepartment(dept.id);
      expect(found).toBeUndefined();
    });
  });

  describe('Line of Business Management', () => {
    it('should create major and minor LOBs', async () => {
      const majorLOB = await contextManager.createLineOfBusiness({
        name: 'Retail Banking',
        type: LineOfBusinessType.MAJOR
      });

      expect(majorLOB.type).toBe(LineOfBusinessType.MAJOR);
      expect(majorLOB.parentId).toBeUndefined();

      const minorLOB = await contextManager.createLineOfBusiness({
        name: 'Credit Cards',
        type: LineOfBusinessType.MINOR,
        parentId: majorLOB.id
      });

      expect(minorLOB.type).toBe(LineOfBusinessType.MINOR);
      expect(minorLOB.parentId).toBe(majorLOB.id);
    });

    it('should get minor LOBs by parent', async () => {
      const major = await contextManager.createLineOfBusiness({
        name: 'Investment Banking',
        type: LineOfBusinessType.MAJOR
      });

      await contextManager.createLineOfBusiness({
        name: 'M&A',
        type: LineOfBusinessType.MINOR,
        parentId: major.id
      });

      await contextManager.createLineOfBusiness({
        name: 'IPO',
        type: LineOfBusinessType.MINOR,
        parentId: major.id
      });

      const minors = await contextManager.getMinorLOBsByParent(major.id);
      expect(minors).toHaveLength(2);
    });
  });

  describe('Configuration Management', () => {
    it('should create security configuration', async () => {
      const config = await contextManager.createConfiguration({
        name: 'Admin Security',
        type: ConfigurationType.SECURITY,
        priority: 100,
        enabled: true,
        criteria: {
          departmentIds: ['dept-1']
        },
        data: {
          permissions: ['read', 'write', 'delete'],
          roles: ['admin'],
          accessLevel: 'ADMIN'
        }
      });

      expect(config.type).toBe(ConfigurationType.SECURITY);
      expect(config.data.permissions).toContain('read');
    });

    it('should create UI configuration', async () => {
      const config = await contextManager.createConfiguration({
        name: 'Dark Theme',
        type: ConfigurationType.UI_VARIATION,
        priority: 50,
        enabled: true,
        criteria: {
          teamIds: ['team-1']
        },
        data: {
          theme: 'dark',
          features: {
            advancedReporting: true,
            betaFeatures: false
          },
          components: {
            dashboard: 'advanced'
          }
        }
      });

      expect(config.type).toBe(ConfigurationType.UI_VARIATION);
      expect(config.data.theme).toBe('dark');
    });
  });

  describe('Context Resolution', () => {
    it('should resolve user context with all entities', async () => {
      const dept = await contextManager.createDepartment({
        name: 'Operations',
        code: 'OPS'
      });

      const pillar = await contextManager.createPillar({
        name: 'Technology',
        code: 'TECH'
      });

      const majorLOB = await contextManager.createLineOfBusiness({
        name: 'Commercial Banking',
        type: LineOfBusinessType.MAJOR
      });

      const team = await contextManager.createTeam({
        name: 'Platform Team',
        code: 'PLT',
        departmentId: dept.id,
        pillarId: pillar.id,
        majorLOBId: majorLOB.id
      });

      const resolved = await contextManager.resolveUserContext({
        userId: 'user-1',
        teamId: team.id
      });

      expect(resolved.department).toBeDefined();
      expect(resolved.department?.name).toBe('Operations');
      expect(resolved.pillar).toBeDefined();
      expect(resolved.pillar?.name).toBe('Technology');
      expect(resolved.majorLOB).toBeDefined();
      expect(resolved.majorLOB?.name).toBe('Commercial Banking');
    });

    it('should validate user context', async () => {
      const dept = await contextManager.createDepartment({
        name: 'HR',
        code: 'HR'
      });

      const validation1 = await contextManager.validateUserContext({
        userId: 'user-1',
        departmentId: dept.id
      });
      expect(validation1.valid).toBe(true);
      expect(validation1.errors).toHaveLength(0);

      const validation2 = await contextManager.validateUserContext({
        userId: 'user-2',
        departmentId: 'invalid-id'
      });
      expect(validation2.valid).toBe(false);
      expect(validation2.errors.length).toBeGreaterThan(0);
    });
  });

  describe('Configuration Matching', () => {
    it('should find matching configurations for user context', async () => {
      const dept = await contextManager.createDepartment({
        name: 'Finance',
        code: 'FIN'
      });

      await contextManager.createConfiguration({
        name: 'Finance Security',
        type: ConfigurationType.SECURITY,
        priority: 100,
        enabled: true,
        criteria: {
          departmentIds: [dept.id]
        },
        data: {
          permissions: ['read', 'write'],
          roles: ['finance_user'],
          accessLevel: 'WRITE'
        }
      });

      await contextManager.createConfiguration({
        name: 'General Security',
        type: ConfigurationType.SECURITY,
        priority: 50,
        enabled: true,
        criteria: {},
        data: {
          permissions: ['read'],
          roles: ['user'],
          accessLevel: 'READ'
        }
      });

      const configs = await contextManager.getMatchingConfigurations(
        { userId: 'user-1', departmentId: dept.id },
        ConfigurationType.SECURITY
      );

      expect(configs.length).toBeGreaterThan(0);
      expect(configs[0].priority).toBeGreaterThanOrEqual(configs[configs.length - 1].priority);
    });

    it('should merge security configurations', async () => {
      const dept = await contextManager.createDepartment({
        name: 'Legal',
        code: 'LEG'
      });

      await contextManager.createConfiguration({
        name: 'Base Security',
        type: ConfigurationType.SECURITY,
        priority: 50,
        enabled: true,
        criteria: {},
        data: {
          permissions: ['read'],
          roles: ['user'],
          accessLevel: 'READ'
        }
      });

      await contextManager.createConfiguration({
        name: 'Legal Security',
        type: ConfigurationType.SECURITY,
        priority: 100,
        enabled: true,
        criteria: {
          departmentIds: [dept.id]
        },
        data: {
          permissions: ['read', 'write', 'legal_review'],
          roles: ['legal_user'],
          accessLevel: 'WRITE'
        }
      });

      const merged = await contextManager.getMergedSecurityConfiguration({
        userId: 'user-1',
        departmentId: dept.id
      });

      expect(merged.permissions).toContain('read');
      expect(merged.permissions).toContain('legal_review');
      expect(merged.roles).toContain('user');
      expect(merged.roles).toContain('legal_user');
      expect(merged.accessLevel).toBe('WRITE');
    });
  });
});
