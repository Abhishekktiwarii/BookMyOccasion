import { Component, ElementRef, HostListener } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ROLE_LABELS } from '../../core/models/models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header
      class="nav"
      [class.nav--public]="!auth.isAuthenticated()"
      [class.nav--admin]="role === 'ADMIN'"
      [class.nav--customer]="role === 'CUSTOMER'"
      [class.is-open]="navOpen"
    >
      <div class="nav__inner">
        @if (role === 'CUSTOMER') {
          <button
            class="nav-burger"
            type="button"
            (click)="navOpen = !navOpen"
            [attr.aria-expanded]="navOpen"
            aria-controls="customer-nav"
            [attr.aria-label]="navOpen ? 'Close menu' : 'Open menu'"
          >
            <span aria-hidden="true"></span>
          </button>
        }

        <a [routerLink]="brandLink" class="brand" aria-label="Manch home">
          <svg class="brand__mark" viewBox="0 0 36 36" aria-hidden="true">
            <rect width="36" height="36" rx="10" fill="#ead7b4"/>
            <path d="M8 27.5V14c0-5.4 4.4-9.4 10-9.4S28 8.6 28 14v13.5" fill="none" stroke="#6b4e1e" stroke-width="2.1" stroke-linecap="round"/>
            <path d="M8 27.5h20" stroke="#6b4e1e" stroke-width="2.1" stroke-linecap="round"/>
            <circle cx="18" cy="15.5" r="2.1" fill="#b0893e"/>
          </svg>
          <span class="brand__lockup">
            <span class="brand__name">Manch</span>
            <span class="brand__tag">for exceptional occasions</span>
          </span>
        </a>

        @if (auth.isAuthenticated()) {
          <nav class="nav__links" id="customer-nav" [attr.aria-label]="role === 'CUSTOMER' ? 'Customer' : 'Primary'">
            @if (role === 'CUSTOMER') {
              <a routerLink="/home" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="closeMenus()">Home</a>
              <a routerLink="/find-venue" routerLinkActive="active" (click)="closeMenus()">Find My Venue</a>
              <a routerLink="/customer/enquiries" routerLinkActive="active" (click)="closeMenus()">My Enquiries</a>
              <a routerLink="/customer/quotes" routerLinkActive="active" (click)="closeMenus()">Quotes</a>
              <a routerLink="/customer/bookings" routerLinkActive="active" (click)="closeMenus()">Bookings</a>
              <a routerLink="/compare" routerLinkActive="active" (click)="closeMenus()">Compare</a>
            }
            @if (role === 'VENUE_PARTNER') {
              <a routerLink="/partner/dashboard" routerLinkActive="active">Dashboard</a>
              <a routerLink="/partner/leads" routerLinkActive="active">Leads</a>
              <a routerLink="/partner/quotes" routerLinkActive="active">Quotes</a>
              <a routerLink="/partner/bookings" routerLinkActive="active">Bookings</a>
              <a routerLink="/partner/wallet" routerLinkActive="active">Wallet</a>
              <a routerLink="/partner/venue" routerLinkActive="active">Venue</a>
            }
            @if (role === 'ADMIN') {
              <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Control center</a>
            }
          </nav>

          <div class="nav__user">
            @if (role === 'CUSTOMER') {
              <button class="nav-bell" type="button" aria-label="Notifications">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6.4 9.2a5.6 5.6 0 1 1 11.2 0c0 3.7 1.4 5.2 1.4 5.2H5s1.4-1.5 1.4-5.2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
                  <path d="M10 18.2a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </button>
              <span class="nav-divider" aria-hidden="true"></span>
              <div class="nav-profile">
                <button
                  class="nav-profile__btn"
                  type="button"
                  id="customer-profile-btn"
                  (click)="menuOpen = !menuOpen"
                  [attr.aria-expanded]="menuOpen"
                  aria-haspopup="menu"
                  aria-controls="customer-profile-menu"
                  [attr.aria-label]="'Account menu for ' + (auth.user()?.name || 'customer')"
                >
                  <span class="nav-avatar" aria-hidden="true">{{ initials }}</span>
                  <span class="nav-profile__copy">
                    <strong>{{ auth.user()?.name }}</strong>
                    <span>{{ labels[role!] }}</span>
                  </span>
                  <svg class="nav-caret" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
                  </svg>
                </button>
                @if (menuOpen) {
                  <div class="nav-menu" role="menu" id="customer-profile-menu" aria-labelledby="customer-profile-btn">
                    <button type="button" role="menuitem" (click)="logout()">Logout</button>
                  </div>
                }
              </div>
            } @else {
              <div>
                <strong>{{ auth.user()?.name }}</strong>
                <p class="muted tiny">{{ labels[role!] }}</p>
              </div>
              <button class="btn btn-ghost" type="button" (click)="logout()">Logout</button>
            }
          </div>
        } @else {
          <nav class="nav__links" aria-label="Primary">
            <a routerLink="/venues" routerLinkActive="active">Explore Venues</a>
            <a routerLink="/" fragment="events">Events</a>
            <a routerLink="/" fragment="how-it-works">How It Works</a>
            <a routerLink="/" fragment="for-venues">For Venues</a>
          </nav>
          <div class="nav__user">
            <a class="btn btn-ghost" routerLink="/login">Login</a>
            <a class="btn btn-primary" routerLink="/login" [queryParams]="{ role: 'CUSTOMER', redirect: '/find-venue' }">Find Your Venue</a>
          </div>
        }
      </div>
    </header>
  `
})
export class NavbarComponent {
  labels = ROLE_LABELS;
  menuOpen = false;
  navOpen = false;

  constructor(public auth: AuthService, private router: Router, private host: ElementRef<HTMLElement>) {}

  get role() {
    return this.auth.user()?.role;
  }

  get brandLink(): string {
    return this.auth.isAuthenticated() ? this.auth.homePath() : '/';
  }

  get initials(): string {
    const parts = (this.auth.user()?.name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'M';
    return parts.slice(0, 2).map(part => part[0].toUpperCase()).join('');
  }

  closeMenus(): void {
    this.menuOpen = false;
    this.navOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.closeMenus();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeMenus();
  }

  logout(): void {
    this.closeMenus();
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
