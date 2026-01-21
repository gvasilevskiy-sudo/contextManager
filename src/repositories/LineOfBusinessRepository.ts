import { LineOfBusiness, LineOfBusinessType } from '../types';
import { BaseRepository } from './BaseRepository';

export class LineOfBusinessRepository extends BaseRepository<LineOfBusiness> {
  async findByType(type: LineOfBusinessType): Promise<LineOfBusiness[]> {
    return this.findByField('type', type);
  }

  async findMajorLOBs(): Promise<LineOfBusiness[]> {
    return this.findByType(LineOfBusinessType.MAJOR);
  }

  async findMinorLOBs(): Promise<LineOfBusiness[]> {
    return this.findByType(LineOfBusinessType.MINOR);
  }

  async findMinorLOBsByParent(parentId: string): Promise<LineOfBusiness[]> {
    return Array.from(this.items.values()).filter(
      lob => lob.type === LineOfBusinessType.MINOR && lob.parentId === parentId
    );
  }

  async findByName(name: string): Promise<LineOfBusiness | undefined> {
    const lobs = await this.findByField('name', name);
    return lobs[0];
  }
}
