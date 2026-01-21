import { Team } from '../types';
import { BaseRepository } from './BaseRepository';

export class TeamRepository extends BaseRepository<Team> {
  async findByCode(code: string): Promise<Team | undefined> {
    const teams = await this.findByField('code', code);
    return teams[0];
  }

  async findByDepartment(departmentId: string): Promise<Team[]> {
    return Array.from(this.items.values()).filter(
      team => team.departmentId === departmentId
    );
  }

  async findByPillar(pillarId: string): Promise<Team[]> {
    return Array.from(this.items.values()).filter(
      team => team.pillarId === pillarId
    );
  }

  async findByMajorLOB(majorLOBId: string): Promise<Team[]> {
    return Array.from(this.items.values()).filter(
      team => team.majorLOBId === majorLOBId
    );
  }

  async findByMinorLOB(minorLOBId: string): Promise<Team[]> {
    return Array.from(this.items.values()).filter(
      team => team.minorLOBId === minorLOBId
    );
  }
}
