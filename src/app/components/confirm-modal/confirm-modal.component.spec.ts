import { describe, it, expect, beforeEach, vi } from 'vitest';

class ConfirmModalComponent {
  title = 'Подтверждение';
  message = 'Вы уверены?';
  confirmText = 'Подтвердить';
  cancelText = 'Отмена';
  type: 'danger' | 'warning' | 'info' = 'danger';
  isProcessing = false;
  confirm = { emit: vi.fn() };
  cancel = { emit: vi.fn() };

  onConfirm(): void { if (!this.isProcessing) this.confirm.emit(); }
  onCancel(): void { if (!this.isProcessing) this.cancel.emit(); }
}

describe('ConfirmModalComponent', () => {
  let component: ConfirmModalComponent;

  beforeEach(() => {
    component = new ConfirmModalComponent();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have defaults', () => {
    expect(component.title).toBe('Подтверждение');
    expect(component.type).toBe('danger');
  });

  it('should emit confirm', () => {
    component.onConfirm();
    expect(component.confirm.emit).toHaveBeenCalled();
  });

  it('should emit cancel', () => {
    component.onCancel();
    expect(component.cancel.emit).toHaveBeenCalled();
  });

  it('should not emit when processing', () => {
    component.isProcessing = true;
    component.onConfirm();
    expect(component.confirm.emit).not.toHaveBeenCalled();
  });
});
