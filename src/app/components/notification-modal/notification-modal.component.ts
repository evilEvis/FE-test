import { Component, EventEmitter, Input, Output, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notification-modal',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notification-modal.component.html',
  styleUrls: ['./notification-modal.component.scss']
})
export class NotificationModalComponent {
  @Input() title = 'Уведомление';
  @Input() message = '';
  @Input() type: 'warning' | 'error' | 'success' = 'warning';

  @Output() close = new EventEmitter<void>();

  getModalMaxWidth(): string {
    const length = this.message.length;
    if (length < 50) return '450px';
    if (length < 100) return '550px';
    if (length < 200) return '650px';
    return '80%';
  }

  @HostListener('document:keydown.escape')
  onEscapePress(): void {
    this.onClose();
  }

  onClose(): void {
    this.close.emit();
  }
}
