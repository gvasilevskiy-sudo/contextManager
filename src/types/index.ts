/**
 * Core types for Business Context Management
 */

export enum LineOfBusinessType {
  MAJOR = 'MAJOR',
  MINOR = 'MINOR'
}

export interface LineOfBusiness {
  id: string;
  name: string;
  type: LineOfBusinessType;
  parentId?: string; // For minor LOBs, references major LOB
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Pillar {
  id: string;
  name: string;
  code: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Team {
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

export interface UserContext {
  userId: string;
  departmentId?: string;
  pillarId?: string;
  teamId?: string;
  majorLOBId?: string;
  minorLOBId?: string;
  additionalAttributes?: Record<string, any>;
}

export interface ContextCriteria {
  departmentIds?: string[];
  pillarIds?: string[];
  teamIds?: string[];
  majorLOBIds?: string[];
  minorLOBIds?: string[];
  matchAll?: boolean; // If true, all criteria must match; if false, any match is sufficient
}

export enum ConfigurationType {
  SECURITY = 'SECURITY',
  SERVICE_MAPPING = 'SERVICE_MAPPING',
  UI_VARIATION = 'UI_VARIATION',
  BUSINESS_RULES = 'BUSINESS_RULES'
}

export interface SecurityConfiguration {
  permissions: string[];
  roles: string[];
  accessLevel: string;
  restrictions?: Record<string, any>;
}

export interface ServiceMappingConfiguration {
  services: Array<{
    serviceId: string;
    serviceName: string;
    endpoint: string;
    enabled: boolean;
    configuration?: Record<string, any>;
  }>;
}

export interface UIConfiguration {
  theme?: string;
  features: Record<string, boolean>;
  components: Record<string, any>;
  layout?: string;
}

export interface BusinessRulesConfiguration {
  rules: Array<{
    ruleId: string;
    ruleName: string;
    condition: string;
    action: string;
    priority: number;
    enabled: boolean;
  }>;
  validators?: Record<string, any>;
}

export type ConfigurationData =
  | SecurityConfiguration
  | ServiceMappingConfiguration
  | UIConfiguration
  | BusinessRulesConfiguration;

export interface Configuration<T extends ConfigurationData = ConfigurationData> {
  id: string;
  name: string;
  type: ConfigurationType;
  criteria: ContextCriteria;
  priority: number; // Higher priority wins in case of conflicts
  data: T;
  enabled: boolean;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResolvedContext {
  userContext: UserContext;
  department?: Department;
  pillar?: Pillar;
  team?: Team;
  majorLOB?: LineOfBusiness;
  minorLOB?: LineOfBusiness;
}

export interface ResolvedConfiguration {
  security: SecurityConfiguration[];
  serviceMapping: ServiceMappingConfiguration[];
  uiVariation: UIConfiguration[];
  businessRules: BusinessRulesConfiguration[];
}
