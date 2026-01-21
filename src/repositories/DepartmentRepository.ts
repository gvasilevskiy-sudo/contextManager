import { Department } from '../types';
import { BaseRepository } from './BaseRepository';

export class DepartmentRepository extends BaseRepository<Department> {
  async findByCode(code: string): Promise<Department | undefined> {
    const departments = await this.findByField('code', code);
    return departments[0];
  }

  async findByName(name: string): Promise<Department | undefined> {
    const departments = await this.findByField('name', name);
    return departments[0];
  }
}
