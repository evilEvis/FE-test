import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private cache = new Map<string, any>();

  get<T>(key: string): T | null {
    if (this.cache.has(key)) return this.cache.get(key);

    const item = localStorage.getItem(key);
    if (!item) return null;

    try {
      const parsed = JSON.parse(item);
      this.cache.set(key, parsed);
      return parsed;
    } catch {
      return null;
    }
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
