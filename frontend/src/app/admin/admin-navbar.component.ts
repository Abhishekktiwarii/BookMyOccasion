import { Component, ElementRef, HostListener } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { ROLE_LABELS } from '../core/models/models';
import { ConfirmDialogComponent } from '../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-admin-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, ConfirmDialogComponent],
  template: `
    <header class="nav nav--partner nav--admin" [class.is-open]="navOpen">
      <div class="nav__inner">
        <button
          class="nav-burger"
          type="button"
          (click)="navOpen = !navOpen"
          [attr.aria-expanded]="navOpen"
          aria-controls="admin-nav"
          [attr.aria-label]="navOpen ? 'Close menu' : 'Open menu'"
        >
          <span aria-hidden="true"></span>
        </button>

        <a routerLink="/admin" class="brand" aria-label="Manch home">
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

        <nav class="nav__links" id="admin-nav" aria-label="Admin">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="closeMenus()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
            Dashboard
          </a>
          <a routerLink="/admin/venues" routerLinkActive="active" (click)="closeMenus()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 20.5V9.2L12 4.5l7.5 4.7V20.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 20.5v-6h4v6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
            Venues
          </a>
          <a routerLink="/admin/customers" routerLinkActive="active" (click)="closeMenus()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16.2" cy="9" r="2.3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.8 19a5.4 5.4 0 0 1 10.4 0M16 16.4a4.2 4.2 0 0 1 4.6 2.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
            Customers
          </a>
          <a routerLink="/admin/leads" routerLinkActive="active" (click)="closeMenus()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.8 19a5.4 5.4 0 0 1 10.4 0" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 8h5M18.5 5.5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            Leads
          </a>
          <a routerLink="/admin/quotes" routerLinkActive="active" (click)="closeMenus()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7.2L19.5 9v11.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 3.8V9h5.2M8.5 13h7M8.5 16.5h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            Quotes
          </a>
          <a routerLink="/admin/bookings" routerLinkActive="active" (click)="closeMenus()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 3.5v4M16 3.5v4M3.5 10h17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            Bookings
          </a>
          <a routerLink="/admin/finance" [class.active]="financeActive" (click)="closeMenus()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 8.2V7.4A1.9 1.9 0 0 1 6.4 5.5h11.2A1.9 1.9 0 0 1 19.5 7.4V8" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3.5" y="8" width="17" height="11.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15.2 13.8h3.6a1.4 1.4 0 0 0 0-2.8h-3.6a1.4 1.4 0 0 0 0 2.8z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
            Finance
          </a>
          <a routerLink="/admin/reviews" routerLinkActive="active" (click)="closeMenus()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.4 13.9 9h4.8l-3.9 3 1.5 4.8L12 14.4 7.7 16.8 9.2 12 5.3 9h4.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
            Reviews
          </a>
        </nav>

        <div class="nav-spacer" aria-hidden="true"></div>

        <div class="nav__user">
          <span class="nav-divider" aria-hidden="true"></span>
          <div class="nav-profile">
            <button
              class="nav-profile__btn"
              type="button"
              id="admin-profile-btn"
              (click)="menuOpen = !menuOpen"
              [attr.aria-expanded]="menuOpen"
              aria-haspopup="menu"
              aria-controls="admin-profile-menu"
              [attr.aria-label]="'Account menu for ' + (auth.user()?.name || 'admin')"
            >
              <span class="nav-avatar" aria-hidden="true">{{ initials }}</span>
              <span class="nav-profile__copy">
                <span class="nav-profile__name">
                  <strong>{{ auth.user()?.name }}</strong>
                  <svg class="nav-caret" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
                  </svg>
                </span>
                <span>{{ labels.ADMIN }}</span>
              </span>
            </button>
            @if (menuOpen) {
              <div class="nav-menu nav-menu--partner" role="menu" id="admin-profile-menu" aria-labelledby="admin-profile-btn">
                <div class="nav-menu__head">
                  <span class="nav-avatar" aria-hidden="true">{{ initials }}</span>
                  <span class="nav-profile__copy">
                    <strong>{{ auth.user()?.name }}</strong>
                    <span>{{ auth.user()?.email }}</span>
                  </span>
                </div>
                <div class="nav-menu__list">
                  <a role="menuitem" routerLink="/admin/profile" routerLinkActive="is-on" (click)="closeMenus()">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                    My Profile
                  </a>
                  <a role="menuitem" routerLink="/admin/profile" fragment="account-security" (click)="closeMenus()">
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
        </div>
      </div>
    </header>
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
export class AdminNavbarComponent {
  labels = ROLE_LABELS;
  navOpen = false;
  menuOpen = false;
  logoutOpen = false;

  constructor(public auth: AuthService, private router: Router, private host: ElementRef<HTMLElement>) {}

  get initials(): string {
    const parts = (this.auth.user()?.name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'M';
    return parts.slice(0, 2).map(part => part[0].toUpperCase()).join('');
  }

  get financeActive(): boolean {
    const path = this.router.url.split('?')[0];
    return path === '/admin/finance' || path.startsWith('/admin/wallets') || path.startsWith('/admin/transactions');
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
    this.logoutOpen = false;
    this.closeMenus();
    this.auth.logout();
    void this.router.navigate(['/login'], { queryParams: { role: 'ADMIN' } });
  }
}
