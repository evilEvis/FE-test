import { describe, it, expect, beforeEach } from 'vitest';

class ThemeService {
  private readonly THEME_KEY = 'theme';
  private isDark = false;
  private listeners: ((isDark: boolean) => void)[] = [];

  constructor() { this.loadTheme(); }

  private loadTheme(): void {
    const saved = localStorage.getItem(this.THEME_KEY);
    this.isDark = saved === 'dark';
  }

  isDark$ = {
    subscribe: (cb: (v: boolean) => void) => {
      this.listeners.push(cb);
      cb(this.isDark);
      return { unsubscribe: () => {} };
    }
  };

  toggleTheme(): void {
    this.isDark = !this.isDark;
    localStorage.setItem(this.THEME_KEY, this.isDark ? 'dark' : 'light');
    this.listeners.forEach(l => l(this.isDark));
  }

  getCurrentTheme(): boolean { return this.isDark; }
}

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    service = new ThemeService();
  });

  it('should default to light theme', () => {
    let isDark = false;
    service.isDark$.subscribe(v => isDark = v);
    expect(isDark).toBe(false);
  });

  it('should toggle theme', () => {
    service.toggleTheme();
    let isDark = false;
    service.isDark$.subscribe(v => isDark = v);
    expect(isDark).toBe(true);
  });

  it('should save to localStorage', () => {
    service.toggleTheme();
    expect(localStorage.getItem('theme')).toBe('dark');
  });
});
