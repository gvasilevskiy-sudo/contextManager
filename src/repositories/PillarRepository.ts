import { Pillar } from '../types';
import { BaseRepository } from './BaseRepository';

export class PillarRepository extends BaseRepository<Pillar> {
  async findByCode(code: string): Promise<Pillar | undefined> {
    const pillars = await this.findByField('code', code);
    return pillars[0];
  }

  async findByName(name: string): Promise<Pillar | undefined> {
    const pillars = await this.findByField('name', name);
    return pillars[0];
  }
}
