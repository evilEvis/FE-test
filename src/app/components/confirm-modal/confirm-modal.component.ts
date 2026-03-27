import { Component, EventEmitter, Input, Output, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './confirm-modal.component.html',
  styleUrls: ['./confirm-modal.component.scss']
})
export class ConfirmModalComponent {
  @Input() title = 'Подтверждение';
  @Input() message = 'Вы уверены, что хотите выполнить это действие?';
  @Input() confirmText = 'Подтвердить';
  @Input() cancelText = 'Отмена';
  @Input() type: 'danger' | 'warning' | 'info' = 'danger';
  @Input() isProcessing = false;

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEscapePress(): void {
    if (!this.isProcessing) {
      this.onCancel();
    }
  }

  onConfirm(): void {
    if (this.isProcessing) return;
    this.confirm.emit();
  }

  onCancel(): void {
    if (this.isProcessing) return;
    this.cancel.emit();
  }
}
