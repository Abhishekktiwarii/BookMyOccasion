import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Role } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { AuthLayoutComponent } from './auth-layout.component';
import { LoginFormComponent } from './login-form.component';
import { SignupFormComponent } from './signup-form.component';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [AuthLayoutComponent, LoginFormComponent, SignupFormComponent],
  host: { class: 'auth-page-host' },
  template: `
    <app-auth-layout [role]="role" [roleChange]="onRole">
      <p class="eyebrow">{{ copy.eyebrow }}</p>
      <h1>{{ copy.title }}</h1>
      <p class="auth-lead">{{ copy.subtitle }}</p>

      @if (mode === 'login' || role === 'ADMIN') {
        <app-login-form
          [role]="role"
          [loading]="loading"
          [error]="error"
          [success]="success"
          [googleMessage]="googleMessage"
          (submitted)="login($event)"
          (google)="google()"
          (switchMode)="mode = $event"
        />
      } @else {
        <app-signup-form
          [role]="role"
          [loading]="loading"
          [error]="error"
          [googleMessage]="googleMessage"
          (submitted)="signup($event)"
          (google)="google()"
          (switchMode)="mode = $event"
        />
      }
    </app-auth-layout>
  `
})
export class AuthPageComponent implements OnInit {
  role: Role = 'CUSTOMER';
  mode: 'login' | 'signup' = 'login';
  loading = false;
  error = '';
  success = '';
  googleMessage = '';
  onRole = (role: Role) => this.setRole(role);

  constructor(
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const path = this.router.url.split('?')[0];
    this.mode = path.startsWith('/signup') ? 'signup' : 'login';
    this.route.queryParamMap.subscribe(params => {
      const role = params.get('role');
      if (role === 'CUSTOMER' || role === 'VENUE_PARTNER' || role === 'ADMIN') {
        this.role = role;
      }
      const mode = params.get('mode');
      if (mode === 'login' || mode === 'signup') {
        this.mode = mode;
      }
      if (this.role === 'ADMIN') {
        this.mode = 'login';
      }
    });
  }

  get copy() {
    if (this.role === 'ADMIN') {
      return {
        eyebrow: 'Restricted',
        title: 'Manch Administration',
        subtitle: 'Secure access to the Manch management console.'
      };
    }
    if (this.role === 'VENUE_PARTNER') {
      return this.mode === 'signup'
        ? {
            eyebrow: 'Partners',
            title: 'Register Your Venue',
            subtitle: 'List your property and receive high-intent enquiries from Manch.'
          }
        : {
            eyebrow: 'Partners',
            title: 'Welcome Back, Partner',
            subtitle: 'Manage your venue, enquiries and bookings with Manch.'
          };
    }
    return this.mode === 'signup'
      ? {
          eyebrow: 'Guests',
          title: 'Create Your Manch Account',
          subtitle: 'Begin with the occasion. We will take care of the venue.'
        }
      : {
          eyebrow: 'Guests',
          title: 'Welcome Back to Manch',
          subtitle: "Let's find the perfect place for your next occasion."
        };
  }

  setRole(role: Role): void {
    this.role = role;
    this.error = '';
    this.success = '';
    this.googleMessage = '';
    if (role === 'ADMIN') {
      this.mode = 'login';
    }
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { role },
      queryParamsHandling: 'merge'
    });
  }

  login(payload: { identifier: string; password: string; rememberMe: boolean }): void {
    this.error = '';
    this.success = '';
    this.loading = true;
    this.auth.login({ ...payload, role: this.role }).subscribe({
      next: () => {
        this.success = 'Signed in. Taking you through…';
        this.loading = false;
        this.redirect();
      },
      error: err => {
        this.loading = false;
        this.error = err.message || 'Unable to sign in. Please check your details.';
      }
    });
  }

  signup(payload: Record<string, string>): void {
    this.error = '';
    this.loading = true;
    this.auth.signup({
      role: this.role,
      fullName: payload['fullName'],
      ownerName: payload['ownerName'],
      venueName: payload['venueName'],
      phone: payload['phone'],
      email: payload['email'],
      password: payload['password'],
      confirmPassword: payload['confirmPassword'],
      city: payload['city'],
      venueType: payload['venueType'] as never,
      rememberMe: true
    }).subscribe({
      next: () => {
        this.loading = false;
        this.redirect();
      },
      error: err => {
        this.loading = false;
        this.error = err.message || 'Unable to create your account.';
      }
    });
  }

  google(): void {
    this.googleMessage = 'Google sign-in will be available soon. Please continue with email or phone.';
  }

  private redirect(): void {
    const redirect = this.route.snapshot.queryParamMap.get('redirect');
    const target = redirect && redirect.startsWith('/') ? redirect : this.auth.homePath();
    void this.router.navigateByUrl(target);
  }
}
