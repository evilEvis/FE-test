import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StorageService } from './storage.service';
import { APP_CONSTANTS } from '../constants/app.constants';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly THEME_KEY = APP_CONSTANTS.STORAGE_KEYS.THEME;
  private isDarkSubject = new BehaviorSubject<boolean>(false);
  public isDark$ = this.isDarkSubject.asObservable();

  constructor(private storage: StorageService) {
    this.loadTheme();
  }

  private loadTheme(): void {
    const savedTheme = this.storage.get<string>(this.THEME_KEY);
    const isDark = savedTheme === 'dark';
    this.isDarkSubject.next(isDark);
    this.applyTheme(isDark);
  }

  private applyTheme(isDark: boolean): void {
    const theme = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  }

  toggleTheme(): void {
    const newIsDark = !this.isDarkSubject.value;
    this.isDarkSubject.next(newIsDark);
    this.storage.set(this.THEME_KEY, newIsDark ? 'dark' : 'light');
    this.applyTheme(newIsDark);
  }

  setTheme(isDark: boolean): void {
    this.isDarkSubject.next(isDark);
    this.storage.set(this.THEME_KEY, isDark ? 'dark' : 'light');
    this.applyTheme(isDark);
  }

  getCurrentTheme(): boolean {
    return this.isDarkSubject.value;
  }
}
