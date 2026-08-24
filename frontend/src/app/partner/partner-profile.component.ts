import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ROLE_LABELS } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { ConfirmDialogComponent } from '../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-partner-profile',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  template: `
    <section class="pprofile">
      <header class="pdash-hero">
        <div>
          <h1>Profile</h1>
          <p>Manage your personal information and account details.</p>
        </div>
      </header>

      <article class="pprofile-card">
        <h2>Personal information</h2>
        <div class="pprofile-identity">
          <span class="pprofile-avatar" aria-hidden="true">{{ initials }}</span>
          <div>
            <strong>{{ auth.user()?.name }}</strong>
            <p>{{ roleLabel }}</p>
            <button class="pprofile-photo" type="button" (click)="photoNotice = true">Change profile photo</button>
            @if (photoNotice) {
              <p class="muted tiny">Profile photos are not available on Manch yet.</p>
            }
          </div>
        </div>

        <form class="pprofile-form" (ngSubmit)="save()">
          @if (error) { <p class="error">{{ error }}</p> }
          @if (notice) { <p class="notice">{{ notice }}</p> }
          <label>
            Full name
            <input [(ngModel)]="name" name="name" required minlength="2" autocomplete="name" />
            @if (fieldError.name) { <span class="error">{{ fieldError.name }}</span> }
          </label>
          <label>
            Email address
            <input [(ngModel)]="email" name="email" type="email" required autocomplete="email" />
            @if (fieldError.email) { <span class="error">{{ fieldError.email }}</span> }
          </label>
          <label>
            Phone number
            <input [(ngModel)]="phone" name="phone" type="tel" required autocomplete="tel" inputmode="numeric" placeholder="10-digit mobile number" />
            @if (fieldError.phone) { <span class="error">{{ fieldError.phone }}</span> }
          </label>
          <div class="pprofile-save">
            <button class="btn btn-primary" type="submit" [disabled]="saving">
              {{ saving ? 'Saving...' : saved ? 'Changes saved' : 'Save changes' }}
            </button>
          </div>
        </form>
      </article>

      <article class="pprofile-card" id="account-security">
        <h2>Account security</h2>
        <div class="pprofile-row">
          <div>
            <strong>Password</strong>
            <p>We’ll send reset instructions to the email or phone on this account.</p>
            @if (passwordNotice) { <p class="notice">{{ passwordNotice }}</p> }
            @if (passwordError) { <p class="error">{{ passwordError }}</p> }
          </div>
          <button class="btn btn-ghost" type="button" (click)="requestPasswordReset()" [disabled]="passwordSending">
            {{ passwordSending ? 'Sending...' : 'Change password' }}
          </button>
        </div>
      </article>

      <article class="pprofile-card">
        <h2>Account</h2>
        <div class="pprofile-row">
          <div>
            <strong>Log out of Manch</strong>
            <p>You can sign back in at any time.</p>
          </div>
          <button class="btn btn-ghost" type="button" (click)="logoutOpen = true">Log out</button>
        </div>
      </article>
    </section>

    <app-confirm-dialog
      [open]="logoutOpen"
      title="Log out?"
      message="Are you sure you want to log out of your Manch account?"
      confirmLabel="Log out"
      (confirm)="logout()"
      (cancel)="logoutOpen = false"
    />
  `
})
export class PartnerProfileComponent implements OnInit {
  labels = ROLE_LABELS;
  name = '';
  email = '';
  phone = '';
  saving = false;
  saved = false;
  error = '';
  notice = '';
  photoNotice = false;
  logoutOpen = false;
  passwordSending = false;
  passwordNotice = '';
  passwordError = '';
  fieldError: { name?: string; email?: string; phone?: string } = {};

  constructor(public auth: AuthService, private router: Router) {}

  get roleLabel(): string {
    const role = this.auth.user()?.role;
    return role ? this.labels[role] : this.labels.CUSTOMER;
  }

  get initials(): string {
    const parts = (this.auth.user()?.name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'M';
    return parts.slice(0, 2).map(part => part[0].toUpperCase()).join('');
  }

  ngOnInit(): void {
    this.syncForm();
  }

  save(): void {
    this.error = '';
    this.notice = '';
    this.saved = false;
    this.fieldError = {};
    const name = this.name.trim();
    const email = this.email.trim();
    const phone = this.phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (name.length < 2) {
      this.fieldError.name = 'Please enter your full name.';
      return;
    }
    if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email)) {
      this.fieldError.email = 'Please enter a valid email address.';
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      this.fieldError.phone = 'Please enter a valid 10-digit Indian mobile number.';
      return;
    }
    this.saving = true;
    this.auth.updateProfile({ name, email, phone }).subscribe({
      next: res => {
        this.saving = false;
        this.saved = true;
        this.notice = res.message || 'Changes saved';
        this.syncForm();
      },
      error: err => {
        this.saving = false;
        this.error = err.message || 'Unable to save your profile.';
      }
    });
  }

  requestPasswordReset(): void {
    const identifier = this.auth.user()?.email || this.auth.user()?.phone || '';
    if (!identifier) {
      this.passwordError = 'No email or phone is available on this account.';
      return;
    }
    this.passwordSending = true;
    this.passwordNotice = '';
    this.passwordError = '';
    this.auth.forgotPassword(identifier, this.auth.user()?.role || 'CUSTOMER').subscribe({
      next: res => {
        this.passwordSending = false;
        this.passwordNotice = res.message || 'If an account exists, reset instructions will be sent.';
      },
      error: err => {
        this.passwordSending = false;
        this.passwordError = err.message || 'Unable to start a password reset.';
      }
    });
  }

  logout(): void {
    const role = this.auth.user()?.role || 'CUSTOMER';
    this.logoutOpen = false;
    this.auth.logout();
    void this.router.navigate(['/login'], { queryParams: { role } });
  }

  private syncForm(): void {
    const user = this.auth.user();
    this.name = user?.name || '';
    this.email = user?.email || '';
    this.phone = user?.phone || '';
  }
}
