import { v4 as uuidv4 } from 'uuid';
import {
  Department,
  Pillar,
  Team,
  LineOfBusiness,
  LineOfBusinessType,
  Configuration,
  ConfigurationType,
  ConfigurationData,
  UserContext,
  ResolvedContext,
  ResolvedConfiguration,
  ContextCriteria
} from '../types';
import {
  DepartmentRepository,
  PillarRepository,
  TeamRepository,
  LineOfBusinessRepository,
  ConfigurationRepository
} from '../repositories';
import { ContextResolutionService } from './ContextResolutionService';
import { ConfigurationMatchingService } from './ConfigurationMatchingService';

/**
 * Main service for managing business contexts and configurations
 */
export class ContextManager {
  private departmentRepo: DepartmentRepository;
  private pillarRepo: PillarRepository;
  private teamRepo: TeamRepository;
  private lobRepo: LineOfBusinessRepository;
  private configRepo: ConfigurationRepository;
  private contextResolutionService: ContextResolutionService;
  private configMatchingService: ConfigurationMatchingService;

  constructor() {
    this.departmentRepo = new DepartmentRepository();
    this.pillarRepo = new PillarRepository();
    this.teamRepo = new TeamRepository();
    this.lobRepo = new LineOfBusinessRepository();
    this.configRepo = new ConfigurationRepository();

    this.contextResolutionService = new ContextResolutionService(
      this.departmentRepo,
      this.pillarRepo,
      this.teamRepo,
      this.lobRepo
    );

    this.configMatchingService = new ConfigurationMatchingService(this.configRepo);
  }

  // ============== Department Management ==============

  async createDepartment(data: Omit<Department, 'id' | 'createdAt' | 'updatedAt'>): Promise<Department> {
    const department: Department = {
      ...data,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    return this.departmentRepo.create(department);
  }

  async getDepartment(id: string): Promise<Department | undefined> {
    return this.departmentRepo.findById(id);
  }

  async getAllDepartments(): Promise<Department[]> {
    return this.departmentRepo.findAll();
  }

  async updateDepartment(id: string, data: Partial<Department>): Promise<Department | undefined> {
    return this.departmentRepo.update(id, data);
  }

  async deleteDepartment(id: string): Promise<boolean> {
    return this.departmentRepo.delete(id);
  }

  // ============== Pillar Management ==============

  async createPillar(data: Omit<Pillar, 'id' | 'createdAt' | 'updatedAt'>): Promise<Pillar> {
    const pillar: Pillar = {
      ...data,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    return this.pillarRepo.create(pillar);
  }

  async getPillar(id: string): Promise<Pillar | undefined> {
    return this.pillarRepo.findById(id);
  }

  async getAllPillars(): Promise<Pillar[]> {
    return this.pillarRepo.findAll();
  }

  async updatePillar(id: string, data: Partial<Pillar>): Promise<Pillar | undefined> {
    return this.pillarRepo.update(id, data);
  }

  async deletePillar(id: string): Promise<boolean> {
    return this.pillarRepo.delete(id);
  }

  // ============== Team Management ==============

  async createTeam(data: Omit<Team, 'id' | 'createdAt' | 'updatedAt'>): Promise<Team> {
    const team: Team = {
      ...data,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    return this.teamRepo.create(team);
  }

  async getTeam(id: string): Promise<Team | undefined> {
    return this.teamRepo.findById(id);
  }

  async getAllTeams(): Promise<Team[]> {
    return this.teamRepo.findAll();
  }

  async getTeamsByDepartment(departmentId: string): Promise<Team[]> {
    return this.teamRepo.findByDepartment(departmentId);
  }

  async getTeamsByPillar(pillarId: string): Promise<Team[]> {
    return this.teamRepo.findByPillar(pillarId);
  }

  async updateTeam(id: string, data: Partial<Team>): Promise<Team | undefined> {
    return this.teamRepo.update(id, data);
  }

  async deleteTeam(id: string): Promise<boolean> {
    return this.teamRepo.delete(id);
  }

  // ============== Line of Business Management ==============

  async createLineOfBusiness(
    data: Omit<LineOfBusiness, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<LineOfBusiness> {
    const lob: LineOfBusiness = {
      ...data,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    return this.lobRepo.create(lob);
  }

  async getLineOfBusiness(id: string): Promise<LineOfBusiness | undefined> {
    return this.lobRepo.findById(id);
  }

  async getAllLinesOfBusiness(): Promise<LineOfBusiness[]> {
    return this.lobRepo.findAll();
  }

  async getMajorLinesOfBusiness(): Promise<LineOfBusiness[]> {
    return this.lobRepo.findMajorLOBs();
  }

  async getMinorLinesOfBusiness(): Promise<LineOfBusiness[]> {
    return this.lobRepo.findMinorLOBs();
  }

  async getMinorLOBsByParent(parentId: string): Promise<LineOfBusiness[]> {
    return this.lobRepo.findMinorLOBsByParent(parentId);
  }

  async updateLineOfBusiness(id: string, data: Partial<LineOfBusiness>): Promise<LineOfBusiness | undefined> {
    return this.lobRepo.update(id, data);
  }

  async deleteLineOfBusiness(id: string): Promise<boolean> {
    return this.lobRepo.delete(id);
  }

  // ============== Configuration Management ==============

  async createConfiguration<T extends ConfigurationData>(
    data: Omit<Configuration<T>, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Configuration<T>> {
    const config: Configuration<T> = {
      ...data,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    return this.configRepo.create(config) as Promise<Configuration<T>>;
  }

  async getConfiguration(id: string): Promise<Configuration | undefined> {
    return this.configRepo.findById(id);
  }

  async getAllConfigurations(): Promise<Configuration[]> {
    return this.configRepo.findAll();
  }

  async getConfigurationsByType(type: ConfigurationType): Promise<Configuration[]> {
    return this.configRepo.findByType(type);
  }

  async updateConfiguration(id: string, data: Partial<Configuration>): Promise<Configuration | undefined> {
    return this.configRepo.update(id, data);
  }

  async deleteConfiguration(id: string): Promise<boolean> {
    return this.configRepo.delete(id);
  }

  // ============== Context Resolution ==============

  async resolveUserContext(userContext: UserContext): Promise<ResolvedContext> {
    return this.contextResolutionService.resolveContext(userContext);
  }

  async validateUserContext(userContext: UserContext): Promise<{ valid: boolean; errors: string[] }> {
    return this.contextResolutionService.validateContext(userContext);
  }

  // ============== Configuration Resolution ==============

  async getConfigurationsForUser(userContext: UserContext): Promise<ResolvedConfiguration> {
    return this.configMatchingService.resolveConfigurations(userContext);
  }

  async getMatchingConfigurations(
    userContext: UserContext,
    type?: ConfigurationType
  ): Promise<Configuration[]> {
    return this.configMatchingService.findMatchingConfigurations(userContext, type);
  }

  async getMergedSecurityConfiguration(userContext: UserContext) {
    const configs = await this.getMatchingConfigurations(userContext, ConfigurationType.SECURITY);
    const securityConfigs = configs.map(c => c.data) as any[];
    return this.configMatchingService.mergeSecurityConfigurations(securityConfigs);
  }

  async getMergedUIConfiguration(userContext: UserContext) {
    const configs = await this.getMatchingConfigurations(userContext, ConfigurationType.UI_VARIATION);
    const uiConfigs = configs.map(c => c.data) as any[];
    return this.configMatchingService.mergeUIConfigurations(uiConfigs);
  }
}
