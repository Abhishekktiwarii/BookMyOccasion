import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (open) {
      <div class="confirm" role="dialog" aria-modal="true" [attr.aria-labelledby]="titleId">
        <button class="confirm__backdrop" type="button" aria-label="Close" (click)="cancel.emit()"></button>
        <div class="confirm__panel">
          <h2 [id]="titleId">{{ title }}</h2>
          <p>{{ message }}</p>
          <div class="confirm__actions">
            <button class="btn btn-ghost" type="button" (click)="cancel.emit()">{{ cancelLabel }}</button>
            <button class="btn btn-primary" type="button" (click)="confirm.emit()">{{ confirmLabel }}</button>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Are you sure?';
  @Input() message = '';
  @Input() confirmLabel = 'Confirm';
  @Input() cancelLabel = 'Cancel';
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  readonly titleId = 'confirm-title';

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open) {
      this.cancel.emit();
    }
  }
}
