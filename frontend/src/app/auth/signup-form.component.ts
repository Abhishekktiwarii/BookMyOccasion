import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Role, VENUE_TYPES, VenueTypeName } from '../core/models/models';
import { AuthInputComponent } from './auth-input.component';
import { PasswordInputComponent } from './password-input.component';
import { UiButtonComponent } from '../shared/components/ui-button.component';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[6-9]\d{9}$/;

@Component({
  selector: 'app-signup-form',
  standalone: true,
  imports: [FormsModule, AuthInputComponent, PasswordInputComponent, UiButtonComponent],
  template: `
    <form class="auth-form" (ngSubmit)="submit()" novalidate>
      @if (role === 'CUSTOMER') {
        <div class="auth-grid">
          <app-auth-input label="Full Name" name="fullName" placeholder="Priya Sharma" autocomplete="name"
            [value]="fullName" [error]="errors.fullName" (valueChange)="fullName = $event" (touched)="validate()" />
          <app-auth-input label="Phone Number" name="phone" placeholder="9876543210" autocomplete="tel" inputmode="tel"
            [value]="phone" [error]="errors.phone" (valueChange)="phone = $event" (touched)="validate()" />
        </div>
        <app-auth-input label="Email" name="email" type="email" placeholder="you@email.com" autocomplete="email"
          [value]="email" [error]="errors.email" (valueChange)="email = $event" (touched)="validate()" />
      } @else {
        <div class="auth-grid">
          <app-auth-input label="Owner Name" name="ownerName" placeholder="Arjun Deshpande" autocomplete="name"
            [value]="ownerName" [error]="errors.ownerName" (valueChange)="ownerName = $event" (touched)="validate()" />
          <app-auth-input label="Venue Name" name="venueName" placeholder="Royal Orchid Banquets"
            [value]="venueName" [error]="errors.venueName" (valueChange)="venueName = $event" (touched)="validate()" />
        </div>
        <div class="auth-grid">
          <app-auth-input label="Phone Number" name="phone" placeholder="9876543210" autocomplete="tel" inputmode="tel"
            [value]="phone" [error]="errors.phone" (valueChange)="phone = $event" (touched)="validate()" />
          <app-auth-input label="Email" name="email" type="email" placeholder="you@email.com" autocomplete="email"
            [value]="email" [error]="errors.email" (valueChange)="email = $event" (touched)="validate()" />
        </div>
        <div class="auth-grid">
          <app-auth-input label="City" name="city" placeholder="Pune" [value]="city" [error]="errors.city"
            (valueChange)="city = $event" (touched)="validate()" />
          <label class="auth-field">
            <span>Venue Type</span>
            <select name="venueType" [(ngModel)]="venueType">
              @for (type of venueTypes; track type) {
                <option [value]="type">{{ labelFor(type) }}</option>
              }
            </select>
          </label>
        </div>
      }

      <div class="auth-grid">
        <app-password-input label="Password" name="password" placeholder="Create a password" autocomplete="new-password"
          [showStrength]="true" [value]="password" [error]="errors.password"
          (valueChange)="password = $event" (touched)="validate()" />
        <app-password-input label="Confirm Password" name="confirmPassword" placeholder="Re-enter password"
          autocomplete="new-password" [value]="confirmPassword" [error]="errors.confirmPassword"
          (valueChange)="confirmPassword = $event" (touched)="validate()" />
      </div>

      @if (error) {
        <p class="auth-banner auth-banner--error">{{ error }}</p>
      }

      <app-ui-button variant="primary" size="lg" type="submit" [block]="true" [loading]="loading">
        {{ loading ? 'Please wait…' : (role === 'VENUE_PARTNER' ? 'Register Your Venue' : 'Create Account') }}
      </app-ui-button>

      <button type="button" class="btn btn-google btn-block" (click)="google.emit()">
        <span class="google-mark">G</span>
        Continue with Google
      </button>
      @if (googleMessage) {
        <p class="auth-note">{{ googleMessage }}</p>
      }
      <p class="auth-switch">
        Already have an account?
        <button type="button" class="linkish" (click)="switchMode.emit('login')">Login</button>
      </p>
    </form>
  `
})
export class SignupFormComponent {
  @Input() role: Role = 'CUSTOMER';
  @Input() loading = false;
  @Input() error = '';
  @Input() googleMessage = '';
  @Output() submitted = new EventEmitter<Record<string, string>>();
  @Output() google = new EventEmitter<void>();
  @Output() switchMode = new EventEmitter<'login'>();

  fullName = '';
  ownerName = '';
  venueName = '';
  phone = '';
  email = '';
  password = '';
  confirmPassword = '';
  city = '';
  venueType: VenueTypeName = 'BANQUET_HALL';
  venueTypes = VENUE_TYPES;
  errors: {
    fullName?: string;
    ownerName?: string;
    venueName?: string;
    phone?: string;
    email?: string;
    city?: string;
    password?: string;
    confirmPassword?: string;
  } = {};

  labelFor(type: string): string {
    return type.split('_').join(' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }

  submit(): void {
    if (!this.validate()) {
      return;
    }
    this.submitted.emit({
      fullName: this.fullName.trim(),
      ownerName: this.ownerName.trim(),
      venueName: this.venueName.trim(),
      phone: this.phone.trim(),
      email: this.email.trim(),
      password: this.password,
      confirmPassword: this.confirmPassword,
      city: this.city.trim(),
      venueType: this.venueType
    });
  }

  validate(): boolean {
    this.errors = {};
    if (this.role === 'CUSTOMER' && !this.fullName.trim()) {
      this.errors.fullName = 'Full name is required.';
    }
    if (this.role === 'VENUE_PARTNER') {
      if (!this.ownerName.trim()) this.errors.ownerName = 'Owner name is required.';
      if (!this.venueName.trim()) this.errors.venueName = 'Venue name is required.';
      if (!this.city.trim()) this.errors.city = 'City is required.';
    }
    const phone = this.phone.replace(/\D/g, '').replace(/^91/, '');
    if (!phone) this.errors.phone = 'Phone number is required.';
    else if (!PHONE_RE.test(phone)) this.errors.phone = 'Enter a valid 10-digit mobile number.';
    if (!this.email.trim()) this.errors.email = 'Email is required.';
    else if (!EMAIL_RE.test(this.email.trim())) this.errors.email = 'Enter a valid email address.';
    if (!this.password) this.errors.password = 'Password is required.';
    else if (this.password.length < 8) this.errors.password = 'Use at least 8 characters.';
    else if (!/[A-Za-z]/.test(this.password) || !/\d/.test(this.password)) {
      this.errors.password = 'Use letters and numbers.';
    }
    if (!this.confirmPassword) this.errors.confirmPassword = 'Confirm your password.';
    else if (this.password !== this.confirmPassword) this.errors.confirmPassword = 'Passwords do not match.';
    return Object.values(this.errors).every(value => !value);
  }
}
