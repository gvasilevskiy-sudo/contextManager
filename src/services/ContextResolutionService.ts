import {
  UserContext,
  ResolvedContext,
  Department,
  Pillar,
  Team,
  LineOfBusiness
} from '../types';
import {
  DepartmentRepository,
  PillarRepository,
  TeamRepository,
  LineOfBusinessRepository
} from '../repositories';

/**
 * Service for resolving user context to full entity details
 */
export class ContextResolutionService {
  constructor(
    private departmentRepo: DepartmentRepository,
    private pillarRepo: PillarRepository,
    private teamRepo: TeamRepository,
    private lobRepo: LineOfBusinessRepository
  ) {}

  /**
   * Resolves a user context to full entity details
   */
  async resolveContext(userContext: UserContext): Promise<ResolvedContext> {
    const resolved: ResolvedContext = {
      userContext
    };

    // Resolve department
    if (userContext.departmentId) {
      resolved.department = await this.departmentRepo.findById(userContext.departmentId);
    }

    // Resolve pillar
    if (userContext.pillarId) {
      resolved.pillar = await this.pillarRepo.findById(userContext.pillarId);
    }

    // Resolve team
    if (userContext.teamId) {
      resolved.team = await this.teamRepo.findById(userContext.teamId);

      // If team is found, also resolve any references it has
      if (resolved.team) {
        if (resolved.team.departmentId && !resolved.department) {
          resolved.department = await this.departmentRepo.findById(resolved.team.departmentId);
        }
        if (resolved.team.pillarId && !resolved.pillar) {
          resolved.pillar = await this.pillarRepo.findById(resolved.team.pillarId);
        }
        if (resolved.team.majorLOBId && !userContext.majorLOBId) {
          userContext.majorLOBId = resolved.team.majorLOBId;
        }
        if (resolved.team.minorLOBId && !userContext.minorLOBId) {
          userContext.minorLOBId = resolved.team.minorLOBId;
        }
      }
    }

    // Resolve major LOB
    if (userContext.majorLOBId) {
      resolved.majorLOB = await this.lobRepo.findById(userContext.majorLOBId);
    }

    // Resolve minor LOB
    if (userContext.minorLOBId) {
      resolved.minorLOB = await this.lobRepo.findById(userContext.minorLOBId);

      // If minor LOB is found and has a parent, also resolve major LOB if not already
      if (resolved.minorLOB?.parentId && !resolved.majorLOB) {
        resolved.majorLOB = await this.lobRepo.findById(resolved.minorLOB.parentId);
      }
    }

    return resolved;
  }

  /**
   * Validates that a user context is valid (all referenced entities exist)
   */
  async validateContext(userContext: UserContext): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    if (userContext.departmentId) {
      const dept = await this.departmentRepo.findById(userContext.departmentId);
      if (!dept) {
        errors.push(`Department ${userContext.departmentId} not found`);
      }
    }

    if (userContext.pillarId) {
      const pillar = await this.pillarRepo.findById(userContext.pillarId);
      if (!pillar) {
        errors.push(`Pillar ${userContext.pillarId} not found`);
      }
    }

    if (userContext.teamId) {
      const team = await this.teamRepo.findById(userContext.teamId);
      if (!team) {
        errors.push(`Team ${userContext.teamId} not found`);
      }
    }

    if (userContext.majorLOBId) {
      const lob = await this.lobRepo.findById(userContext.majorLOBId);
      if (!lob) {
        errors.push(`Major LOB ${userContext.majorLOBId} not found`);
      }
    }

    if (userContext.minorLOBId) {
      const lob = await this.lobRepo.findById(userContext.minorLOBId);
      if (!lob) {
        errors.push(`Minor LOB ${userContext.minorLOBId} not found`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
