import { Component, ElementRef, HostListener } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ROLE_LABELS } from '../../core/models/models';
import { VenuePartnerNavbarComponent } from './venue-partner-navbar.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, VenuePartnerNavbarComponent, ConfirmDialogComponent],
  template: `
    @if (role === 'VENUE_PARTNER') {
      <app-venue-partner-navbar />
    } @else {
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
              <a routerLink="/home" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="closeMenus()">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 11.2 12 4.8l7.5 6.4V20a1.5 1.5 0 0 1-1.5 1.5h-4.2v-6.2H10.2V21.5H6A1.5 1.5 0 0 1 4.5 20z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
                Home
              </a>
              <a routerLink="/find-venue" routerLinkActive="active" (click)="closeMenus()">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 16.2 20.2 20.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
                Find My Venue
              </a>
              <a routerLink="/customer/enquiries" routerLinkActive="active" (click)="closeMenus()">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16.2" cy="9" r="2.3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.8 19a5.4 5.4 0 0 1 10.4 0M16 16.4a4.2 4.2 0 0 1 4.6 2.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                My Enquiries
              </a>
              <a routerLink="/customer/quotes" routerLinkActive="active" (click)="closeMenus()">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7.2L19.5 9v11.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 3.8V9h5.2M8.5 13h7M8.5 16.5h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
                Quotes
              </a>
              <a routerLink="/customer/bookings" routerLinkActive="active" (click)="closeMenus()">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 3.5v4M16 3.5v4M3.5 10h17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
                Bookings
              </a>
              <a routerLink="/compare" routerLinkActive="active" (click)="closeMenus()">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="7" height="15" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="13.5" y="4.5" width="7" height="15" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.2 9h1.6M6.2 12.5h1.6M16.2 9h1.6M16.2 12.5h1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
                Compare
              </a>
            }
            @if (role === 'ADMIN') {
              <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Control center</a>
            }
          </nav>

          @if (role === 'CUSTOMER') {
            <div class="nav-spacer" aria-hidden="true"></div>
          }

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
                    <span class="nav-profile__name">
                      <strong>{{ auth.user()?.name }}</strong>
                      <svg class="nav-caret" viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
                      </svg>
                    </span>
                    <span>{{ labels[role!] }}</span>
                  </span>
                </button>
                @if (menuOpen) {
                  <div class="nav-menu nav-menu--account" role="menu" id="customer-profile-menu" aria-labelledby="customer-profile-btn">
                    <div class="nav-menu__head">
                      <span class="nav-avatar" aria-hidden="true">{{ initials }}</span>
                      <span class="nav-profile__copy">
                        <strong>{{ auth.user()?.name }}</strong>
                        <span>{{ auth.user()?.email }}</span>
                      </span>
                    </div>
                    <div class="nav-menu__list">
                      <a role="menuitem" routerLink="/customer/profile" routerLinkActive="is-on" (click)="closeMenus()">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                        My Profile
                      </a>
                      <a role="menuitem" routerLink="/customer/profile" fragment="account-security" (click)="closeMenus()">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.5v2.2M12 18.3v2.2M4.7 6.7l1.6 1.6M17.7 15.7l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.7 17.3l1.6-1.6M17.7 8.3l1.6-1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
                        Account Settings
                      </a>
                    </div>
                    <button type="button" role="menuitem" class="nav-menu__logout" (click)="askLogout()">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7V5.8A1.8 1.8 0 0 1 11.8 4H18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6.2A1.8 1.8 0 0 1 10 18.2V17M4 12h10M7 9l-3 3 3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
                      Logout
                    </button>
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
    }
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
export class NavbarComponent {
  labels = ROLE_LABELS;
  menuOpen = false;
  navOpen = false;
  logoutOpen = false;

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

  askLogout(): void {
    this.closeMenus();
    this.logoutOpen = true;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.closeMenus();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.logoutOpen) {
      this.logoutOpen = false;
      return;
    }
    this.closeMenus();
  }

  logout(): void {
    const role = this.auth.user()?.role || 'CUSTOMER';
    this.logoutOpen = false;
    this.closeMenus();
    this.auth.logout();
    void this.router.navigate(['/login'], { queryParams: { role } });
  }
}
