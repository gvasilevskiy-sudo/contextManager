/**
 * Base repository with in-memory storage
 * Can be extended to use database in production
 */

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export class BaseRepository<T extends BaseEntity> {
  protected items: Map<string, T> = new Map();

  async create(item: T): Promise<T> {
    this.items.set(item.id, item);
    return item;
  }

  async findById(id: string): Promise<T | undefined> {
    return this.items.get(id);
  }

  async findAll(): Promise<T[]> {
    return Array.from(this.items.values());
  }

  async update(id: string, updates: Partial<T>): Promise<T | undefined> {
    const item = this.items.get(id);
    if (!item) {
      return undefined;
    }

    const updated = {
      ...item,
      ...updates,
      id,
      updatedAt: new Date()
    };

    this.items.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.items.delete(id);
  }

  async findByField<K extends keyof T>(field: K, value: T[K]): Promise<T[]> {
    return Array.from(this.items.values()).filter(item => item[field] === value);
  }

  async findByFields(criteria: Partial<T>): Promise<T[]> {
    return Array.from(this.items.values()).filter(item => {
      return Object.entries(criteria).every(([key, value]) => {
        return item[key as keyof T] === value;
      });
    });
  }

  async count(): Promise<number> {
    return this.items.size;
  }

  async clear(): Promise<void> {
    this.items.clear();
  }
}
