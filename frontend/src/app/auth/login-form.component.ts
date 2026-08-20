import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Role } from '../core/models/models';
import { AuthInputComponent } from './auth-input.component';
import { PasswordInputComponent } from './password-input.component';
import { UiButtonComponent } from '../shared/components/ui-button.component';

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthInputComponent, PasswordInputComponent, UiButtonComponent],
  template: `
    <form class="auth-form" (ngSubmit)="submit()" novalidate>
      <app-auth-input
        [label]="identifierLabel"
        name="identifier"
        [placeholder]="identifierPlaceholder"
        autocomplete="username"
        [value]="identifier"
        [error]="errors.identifier"
        (valueChange)="identifier = $event"
        (touched)="validate()"
      />
      <app-password-input
        label="Password"
        name="password"
        placeholder="Enter your password"
        autocomplete="current-password"
        [value]="password"
        [error]="errors.password"
        (valueChange)="password = $event"
        (touched)="validate()"
      />

      <div class="auth-row">
        <label class="auth-check">
          <input type="checkbox" [(ngModel)]="rememberMe" name="rememberMe" />
          Remember me
        </label>
        <a routerLink="/forgot-password" [queryParams]="{ role }">Forgot Password?</a>
      </div>

      @if (error) {
        <p class="auth-banner auth-banner--error">{{ error }}</p>
      }
      @if (success) {
        <p class="auth-banner auth-banner--ok">{{ success }}</p>
      }

      <app-ui-button variant="primary" size="lg" type="submit" [block]="true" [loading]="loading">
        {{ loading ? 'Signing in…' : 'Login' }}
      </app-ui-button>

      @if (role !== 'ADMIN') {
        <button type="button" class="btn btn-google btn-block" (click)="google.emit()">
          <span class="google-mark">G</span>
          Continue with Google
        </button>
        @if (googleMessage) {
          <p class="auth-note">{{ googleMessage }}</p>
        }
        <p class="auth-switch">
          @if (role === 'CUSTOMER') {
            New to Manch? <button type="button" class="linkish" (click)="switchMode.emit('signup')">Create Account</button>
          } @else {
            New partner? <button type="button" class="linkish" (click)="switchMode.emit('signup')">Register Your Venue</button>
          }
        </p>
      }
    </form>
  `
})
export class LoginFormComponent {
  @Input() role: Role = 'CUSTOMER';
  @Input() loading = false;
  @Input() error = '';
  @Input() success = '';
  @Input() googleMessage = '';
  @Output() submitted = new EventEmitter<{ identifier: string; password: string; rememberMe: boolean }>();
  @Output() google = new EventEmitter<void>();
  @Output() switchMode = new EventEmitter<'signup'>();

  identifier = '';
  password = '';
  rememberMe = true;
  errors: { identifier?: string; password?: string } = {};

  get identifierLabel(): string {
    if (this.role === 'ADMIN') return 'Admin ID / Email';
    if (this.role === 'VENUE_PARTNER') return 'Phone Number / Partner ID / Email';
    return 'Phone Number / Email';
  }

  get identifierPlaceholder(): string {
    if (this.role === 'ADMIN') return 'admin@bookmyoccasion.com or ADM-1';
    if (this.role === 'VENUE_PARTNER') return 'Email, phone or VP-2';
    return 'Email or mobile number';
  }

  submit(): void {
    if (!this.validate()) {
      return;
    }
    this.submitted.emit({
      identifier: this.identifier.trim(),
      password: this.password,
      rememberMe: this.rememberMe
    });
  }

  validate(): boolean {
    this.errors = {};
    if (!this.identifier.trim()) {
      this.errors.identifier = 'This field is required.';
    }
    if (!this.password) {
      this.errors.password = 'Password is required.';
    }
    return !this.errors.identifier && !this.errors.password;
  }
}
