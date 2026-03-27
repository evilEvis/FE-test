import { describe, it, expect, beforeEach } from 'vitest';

class StorageService {
  private cache = new Map<string, any>();

  get<T>(key: string): T | null {
    if (this.cache.has(key)) return this.cache.get(key);
    const item = localStorage.getItem(key);
    if (!item) return null;
    const parsed = JSON.parse(item);
    this.cache.set(key, parsed);
    return parsed;
  }

  set(key: string, value: any): void {
    this.cache.set(key, value);
    localStorage.setItem(key, JSON.stringify(value));
  }

  remove(key: string): void {
    this.cache.delete(key);
    localStorage.removeItem(key);
  }

  clear(): void {
    this.cache.clear();
    localStorage.clear();
  }
}

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    localStorage.clear();
    service = new StorageService();
  });

  it('should set and get value', () => {
    service.set('key', { test: 'value' });
    const value = service.get('key');
    expect(value).toEqual({ test: 'value' });
  });

  it('should return null for non-existent key', () => {
    const value = service.get('non-existent');
    expect(value).toBeNull();
  });

  it('should remove value', () => {
    service.set('key', 'value');
    service.remove('key');
    const value = service.get('key');
    expect(value).toBeNull();
  });

  it('should clear all', () => {
    service.set('key1', 'value1');
    service.set('key2', 'value2');
    service.clear();
    expect(service.get('key1')).toBeNull();
    expect(service.get('key2')).toBeNull();
  });
});
