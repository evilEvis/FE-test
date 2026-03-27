import { describe, it, expect, beforeEach, vi } from 'vitest';

class NotificationModalComponent {
  title = 'Уведомление';
  message = '';
  type: 'warning' | 'error' | 'success' = 'warning';
  close = { emit: vi.fn() };

  getModalMaxWidth(): string {
    const len = this.message.length;
    if (len < 50) return '450px';
    if (len < 100) return '550px';
    if (len < 200) return '650px';
    return '80%';
  }

  onClose(): void { this.close.emit(); }
}

describe('NotificationModalComponent', () => {
  let component: NotificationModalComponent;

  beforeEach(() => {
    component = new NotificationModalComponent();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate width correctly', () => {
    component.message = 'Short';
    expect(component.getModalMaxWidth()).toBe('450px');

    component.message = 'A'.repeat(60);
    expect(component.getModalMaxWidth()).toBe('550px');

    component.message = 'A'.repeat(120);
    expect(component.getModalMaxWidth()).toBe('650px');

    component.message = 'A'.repeat(250);
    expect(component.getModalMaxWidth()).toBe('80%');
  });

  it('should emit close', () => {
    component.onClose();
    expect(component.close.emit).toHaveBeenCalled();
  });
});
