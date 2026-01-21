import { Configuration, ConfigurationType, ConfigurationData } from '../types';
import { BaseRepository } from './BaseRepository';

export class ConfigurationRepository extends BaseRepository<Configuration> {
  async findByType(type: ConfigurationType): Promise<Configuration[]> {
    return this.findByField('type', type);
  }

  async findEnabled(): Promise<Configuration[]> {
    return this.findByField('enabled', true);
  }

  async findByTypeAndEnabled(type: ConfigurationType): Promise<Configuration[]> {
    return Array.from(this.items.values()).filter(
      config => config.type === type && config.enabled
    );
  }

  async findSortedByPriority(): Promise<Configuration[]> {
    const configs = await this.findAll();
    return configs.sort((a, b) => b.priority - a.priority);
  }
}
