import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-auth-input',
  standalone: true,
  imports: [FormsModule],
  template: `
    <label class="auth-field">
      <span>{{ label }}</span>
      <input
        [type]="type"
        [name]="name"
        [placeholder]="placeholder"
        [required]="required"
        [autocomplete]="autocomplete"
        [attr.inputmode]="inputmode || null"
        [ngModel]="value"
        (ngModelChange)="valueChange.emit($event)"
        (blur)="touched.emit()"
      />
      @if (error) {
        <em class="auth-error">{{ error }}</em>
      }
    </label>
  `
})
export class AuthInputComponent {
  @Input() label = '';
  @Input() name = '';
  @Input() type = 'text';
  @Input() placeholder = '';
  @Input() required = true;
  @Input() autocomplete = 'off';
  @Input() inputmode = '';
  @Input() value = '';
  @Input() error: string | undefined | null = '';
  @Output() valueChange = new EventEmitter<string>();
  @Output() touched = new EventEmitter<void>();
}
