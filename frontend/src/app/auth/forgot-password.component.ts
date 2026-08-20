import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Role } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { AuthLayoutComponent } from './auth-layout.component';
import { AuthInputComponent } from './auth-input.component';
import { UiButtonComponent } from '../shared/components/ui-button.component';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [RouterLink, AuthLayoutComponent, AuthInputComponent, UiButtonComponent],
  host: { class: 'auth-page-host' },
  template: `
    <app-auth-layout [role]="role" [roleChange]="onRole">
      <p class="eyebrow">Account recovery</p>
      <h1>Forgot Password?</h1>
      <p class="auth-lead">Enter the email or phone on your Manch account. We will send reset instructions if it exists.</p>
      <form class="auth-form" (ngSubmit)="submit()">
        <app-auth-input
          [label]="role === 'ADMIN' ? 'Admin ID / Email' : 'Phone Number / Email'"
          name="identifier"
          [value]="identifier"
          [error]="errorField"
          (valueChange)="identifier = $event"
        />
        @if (message) {
          <p class="auth-banner auth-banner--ok">{{ message }}</p>
        }
        @if (error) {
          <p class="auth-banner auth-banner--error">{{ error }}</p>
        }
        <app-ui-button variant="primary" size="lg" type="submit" [block]="true" [loading]="loading">
          {{ loading ? 'Sending…' : 'Send reset instructions' }}
        </app-ui-button>
        <p class="auth-switch">
          Remembered it? <a routerLink="/login" [queryParams]="{ role }">Return to login</a>
        </p>
      </form>
    </app-auth-layout>
  `
})
export class ForgotPasswordComponent {
  role: Role = 'CUSTOMER';
  identifier = '';
  loading = false;
  message = '';
  error = '';
  errorField = '';
  onRole = (role: Role) => this.role = role;

  constructor(private auth: AuthService, private route: ActivatedRoute) {
    const role = this.route.snapshot.queryParamMap.get('role');
    if (role === 'CUSTOMER' || role === 'VENUE_PARTNER' || role === 'ADMIN') {
      this.role = role;
    }
  }

  submit(): void {
    this.error = '';
    this.errorField = '';
    this.message = '';
    if (!this.identifier.trim()) {
      this.errorField = 'This field is required.';
      return;
    }
    this.loading = true;
    this.auth.forgotPassword(this.identifier.trim(), this.role).subscribe({
      next: res => {
        this.loading = false;
        this.message = res.message || 'If an account exists, reset instructions will be sent.';
      },
      error: err => {
        this.loading = false;
        this.error = err.message || 'Unable to process that request.';
      }
    });
  }
}
