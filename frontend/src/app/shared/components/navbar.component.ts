import { Component, ElementRef, HostListener } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ROLE_LABELS } from '../../core/models/models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="nav" [class.nav--public]="!auth.isAuthenticated()" [class.nav--admin]="role === 'ADMIN'" [class.nav--customer]="role === 'CUSTOMER'" [class.is-open]="navOpen">
      @if (role === 'CUSTOMER') {
        <button class="nav-burger" type="button" (click)="navOpen = !navOpen" [attr.aria-expanded]="navOpen" aria-controls="customer-nav">
          <span class="sr-only">{{ navOpen ? 'Close menu' : 'Open menu' }}</span>
          <span aria-hidden="true"></span>
        </button>
      }
      <a [routerLink]="brandLink" class="brand">Manch</a>
      @if (auth.isAuthenticated()) {
        <nav class="nav__links" id="customer-nav">
          @if (role === 'CUSTOMER') {
            <a routerLink="/home" routerLinkActive="active" (click)="navOpen = false">Home</a>
            <a routerLink="/find-venue" routerLinkActive="active" (click)="navOpen = false">Find My Venue</a>
            <a routerLink="/customer/enquiries" routerLinkActive="active" (click)="navOpen = false">My Enquiries</a>
            <a routerLink="/customer/quotes" routerLinkActive="active" (click)="navOpen = false">Quotes</a>
            <a routerLink="/customer/bookings" routerLinkActive="active" (click)="navOpen = false">Bookings</a>
            <a routerLink="/compare" routerLinkActive="active" (click)="navOpen = false">Compare</a>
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
                <path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 13 6 9z" fill="none" stroke="currentColor" stroke-width="1.6"/>
                <path d="M10 18a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.6"/>
              </svg>
            </button>
            <div class="nav-profile">
              <button class="nav-profile__btn" type="button" (click)="menuOpen = !menuOpen" [attr.aria-expanded]="menuOpen" aria-haspopup="true" [attr.aria-label]="'Account menu for ' + (auth.user()?.name || 'customer')">
                <span class="nav-avatar" aria-hidden="true">{{ initials }}</span>
                <span class="nav-profile__copy">
                  <strong>{{ auth.user()?.name }}</strong>
                  <p class="muted tiny">{{ labels[role!] }}</p>
                </span>
                <span class="nav-caret" aria-hidden="true"></span>
              </button>
              @if (menuOpen) {
                <div class="nav-menu" role="menu">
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
        <nav class="nav__links">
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

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.menuOpen = false;
      this.navOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.menuOpen = false;
    this.navOpen = false;
  }

  logout(): void {
    this.menuOpen = false;
    this.navOpen = false;
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
