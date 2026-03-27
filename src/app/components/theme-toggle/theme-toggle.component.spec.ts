import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BehaviorSubject } from 'rxjs';

class ThemeToggleComponent {
  isDarkTheme = false;
  constructor(private themeService: any) {}

  ngOnInit(): void {
    this.themeService.isDark$.subscribe((v: boolean) => { this.isDarkTheme = v; });
  }

  toggleTheme(): void { this.themeService.toggleTheme(); }
}

describe('ThemeToggleComponent', () => {
  let component: ThemeToggleComponent;
  let mockService: any;
  let subject: BehaviorSubject<boolean>;

  beforeEach(() => {
    subject = new BehaviorSubject(false);
    mockService = { isDark$: subject.asObservable(), toggleTheme: vi.fn() };
    component = new ThemeToggleComponent(mockService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with light theme', () => {
    expect(component.isDarkTheme).toBe(false);
  });

  it('should update on service change', () => {
    component.ngOnInit();
    subject.next(true);
    expect(component.isDarkTheme).toBe(true);
  });

  it('should call toggleTheme', () => {
    component.toggleTheme();
    expect(mockService.toggleTheme).toHaveBeenCalled();
  });
});
