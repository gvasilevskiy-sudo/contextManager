import {
  Configuration,
  ContextCriteria,
  UserContext,
  ConfigurationType,
  SecurityConfiguration,
  ServiceMappingConfiguration,
  UIConfiguration,
  BusinessRulesConfiguration,
  ResolvedConfiguration
} from '../types';
import { ConfigurationRepository } from '../repositories';

/**
 * Service for matching configurations to user contexts
 */
export class ConfigurationMatchingService {
  constructor(private configRepo: ConfigurationRepository) {}

  /**
   * Checks if a user context matches the configuration criteria
   */
  matchesCriteria(userContext: UserContext, criteria: ContextCriteria): boolean {
    const checks: boolean[] = [];

    // Check department
    if (criteria.departmentIds && criteria.departmentIds.length > 0) {
      if (userContext.departmentId) {
        checks.push(criteria.departmentIds.includes(userContext.departmentId));
      } else {
        checks.push(false);
      }
    }

    // Check pillar
    if (criteria.pillarIds && criteria.pillarIds.length > 0) {
      if (userContext.pillarId) {
        checks.push(criteria.pillarIds.includes(userContext.pillarId));
      } else {
        checks.push(false);
      }
    }

    // Check team
    if (criteria.teamIds && criteria.teamIds.length > 0) {
      if (userContext.teamId) {
        checks.push(criteria.teamIds.includes(userContext.teamId));
      } else {
        checks.push(false);
      }
    }

    // Check major LOB
    if (criteria.majorLOBIds && criteria.majorLOBIds.length > 0) {
      if (userContext.majorLOBId) {
        checks.push(criteria.majorLOBIds.includes(userContext.majorLOBId));
      } else {
        checks.push(false);
      }
    }

    // Check minor LOB
    if (criteria.minorLOBIds && criteria.minorLOBIds.length > 0) {
      if (userContext.minorLOBId) {
        checks.push(criteria.minorLOBIds.includes(userContext.minorLOBId));
      } else {
        checks.push(false);
      }
    }

    // If no criteria specified, it matches all
    if (checks.length === 0) {
      return true;
    }

    // Apply matchAll logic
    if (criteria.matchAll) {
      return checks.every(check => check === true);
    } else {
      return checks.some(check => check === true);
    }
  }

  /**
   * Finds all configurations that match the user context
   */
  async findMatchingConfigurations(
    userContext: UserContext,
    type?: ConfigurationType
  ): Promise<Configuration[]> {
    let configs: Configuration[];

    if (type) {
      configs = await this.configRepo.findByTypeAndEnabled(type);
    } else {
      configs = await this.configRepo.findEnabled();
    }

    // Filter by matching criteria
    const matching = configs.filter(config =>
      this.matchesCriteria(userContext, config.criteria)
    );

    // Sort by priority (highest first)
    return matching.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Resolves all configurations for a user context
   */
  async resolveConfigurations(userContext: UserContext): Promise<ResolvedConfiguration> {
    const [security, serviceMapping, uiVariation, businessRules] = await Promise.all([
      this.findMatchingConfigurations(userContext, ConfigurationType.SECURITY),
      this.findMatchingConfigurations(userContext, ConfigurationType.SERVICE_MAPPING),
      this.findMatchingConfigurations(userContext, ConfigurationType.UI_VARIATION),
      this.findMatchingConfigurations(userContext, ConfigurationType.BUSINESS_RULES)
    ]);

    return {
      security: security.map(c => c.data as SecurityConfiguration),
      serviceMapping: serviceMapping.map(c => c.data as ServiceMappingConfiguration),
      uiVariation: uiVariation.map(c => c.data as UIConfiguration),
      businessRules: businessRules.map(c => c.data as BusinessRulesConfiguration)
    };
  }

  /**
   * Merges security configurations (combines permissions and roles)
   */
  mergeSecurityConfigurations(configs: SecurityConfiguration[]): SecurityConfiguration {
    const merged: SecurityConfiguration = {
      permissions: [],
      roles: [],
      accessLevel: 'NONE',
      restrictions: {}
    };

    for (const config of configs) {
      // Combine permissions (unique)
      merged.permissions = [...new Set([...merged.permissions, ...config.permissions])];

      // Combine roles (unique)
      merged.roles = [...new Set([...merged.roles, ...config.roles])];

      // Take highest access level
      if (this.compareAccessLevel(config.accessLevel, merged.accessLevel) > 0) {
        merged.accessLevel = config.accessLevel;
      }

      // Merge restrictions
      if (config.restrictions) {
        merged.restrictions = { ...merged.restrictions, ...config.restrictions };
      }
    }

    return merged;
  }

  /**
   * Merges UI configurations (latest takes precedence)
   */
  mergeUIConfigurations(configs: UIConfiguration[]): UIConfiguration {
    const merged: UIConfiguration = {
      features: {},
      components: {}
    };

    // Process in reverse order (lowest priority first, highest last)
    for (const config of [...configs].reverse()) {
      if (config.theme) {
        merged.theme = config.theme;
      }
      if (config.layout) {
        merged.layout = config.layout;
      }
      merged.features = { ...merged.features, ...config.features };
      merged.components = { ...merged.components, ...config.components };
    }

    return merged;
  }

  /**
   * Compares access levels (returns positive if a > b, negative if a < b, 0 if equal)
   */
  private compareAccessLevel(a: string, b: string): number {
    const levels = ['NONE', 'READ', 'WRITE', 'ADMIN', 'SUPER_ADMIN'];
    return levels.indexOf(a) - levels.indexOf(b);
  }
}
