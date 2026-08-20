import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-password-input',
  standalone: true,
  imports: [FormsModule],
  template: `
    <label class="auth-field">
      <span>{{ label }}</span>
      <span class="auth-password">
        <input
          [type]="visible ? 'text' : 'password'"
          [name]="name"
          [placeholder]="placeholder"
          [required]="required"
          [autocomplete]="autocomplete"
          [ngModel]="value"
          (ngModelChange)="onChange($event)"
          (blur)="touched.emit()"
        />
        <button type="button" class="auth-password__toggle" (click)="visible = !visible">
          {{ visible ? 'Hide' : 'Show' }}
        </button>
      </span>
      @if (showStrength && value) {
        <span class="auth-strength" [attr.data-level]="strength.level">
          <span class="auth-strength__track"><i [style.width.%]="strength.percent"></i></span>
          <em>{{ strength.label }}</em>
        </span>
      }
      @if (error) {
        <em class="auth-error">{{ error }}</em>
      }
    </label>
  `
})
export class PasswordInputComponent {
  @Input() label = 'Password';
  @Input() name = 'password';
  @Input() placeholder = '';
  @Input() required = true;
  @Input() showStrength = false;
  @Input() autocomplete = 'current-password';
  @Input() value = '';
  @Input() error: string | undefined | null = '';
  @Output() valueChange = new EventEmitter<string>();
  @Output() touched = new EventEmitter<void>();

  visible = false;
  strength = { level: 'empty', percent: 0, label: '' };

  onChange(value: string): void {
    this.value = value;
    this.strength = this.score(value);
    this.valueChange.emit(value);
  }

  private score(value: string): { level: string; percent: number; label: string } {
    if (!value) {
      return { level: 'empty', percent: 0, label: '' };
    }
    let points = 0;
    if (value.length >= 8) points += 1;
    if (value.length >= 12) points += 1;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) points += 1;
    if (/\d/.test(value)) points += 1;
    if (/[^A-Za-z0-9]/.test(value)) points += 1;
    if (points <= 2) return { level: 'weak', percent: 28, label: 'Weak' };
    if (points === 3) return { level: 'fair', percent: 52, label: 'Fair' };
    if (points === 4) return { level: 'strong', percent: 76, label: 'Strong' };
    return { level: 'excellent', percent: 100, label: 'Excellent' };
  }
}
