import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-ui-button',
  standalone: true,
  template: `
    <button
      class="btn"
      [class.btn-primary]="variant === 'primary'"
      [class.btn-ghost]="variant === 'ghost'"
      [class.btn-google]="variant === 'google'"
      [class.btn-lg]="size === 'lg'"
      [class.btn-block]="block"
      [type]="type"
      [disabled]="disabled || loading"
    >
      @if (loading) { <span class="btn-spinner"></span> }
      <ng-content />
    </button>
  `
})
export class UiButtonComponent {
  @Input() variant: 'primary' | 'ghost' | 'google' = 'primary';
  @Input() size: 'md' | 'lg' = 'md';
  @Input() type: 'button' | 'submit' = 'button';
  @Input() block = false;
  @Input() disabled = false;
  @Input() loading = false;
  @Output() pressed = new EventEmitter<void>();
}
