import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ROLE_LABELS } from '../../core/models/models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="nav" [class.nav--public]="!auth.isAuthenticated()">
      <a [routerLink]="brandLink" class="brand">Manch</a>
      @if (auth.isAuthenticated()) {
        <nav class="nav__links">
          @if (role === 'CUSTOMER') {
            <a routerLink="/home" routerLinkActive="active">Home</a>
            <a routerLink="/find-venue" routerLinkActive="active">Find My Venue</a>
            <a routerLink="/customer/enquiries" routerLinkActive="active">My Enquiries</a>
            <a routerLink="/customer/quotes" routerLinkActive="active">Quotes</a>
            <a routerLink="/bookings" routerLinkActive="active">Bookings</a>
            <a routerLink="/compare" routerLinkActive="active">Compare</a>
          }
          @if (role === 'VENUE_PARTNER') {
            <a routerLink="/partner/dashboard" routerLinkActive="active">Dashboard</a>
            <a routerLink="/partner/leads" routerLinkActive="active">Leads</a>
            <a routerLink="/partner/quotes" routerLinkActive="active">Quotes</a>
            <a routerLink="/partner/bookings" routerLinkActive="active">Bookings</a>
            <a routerLink="/partner/venue" routerLinkActive="active">Venue</a>
          }
          @if (role === 'ADMIN') {
            <a routerLink="/admin" routerLinkActive="active">Dashboard</a>
            <a routerLink="/admin/venues" routerLinkActive="active">Venues</a>
            <a routerLink="/admin/customers" routerLinkActive="active">Customers</a>
            <a routerLink="/admin/leads" routerLinkActive="active">Leads</a>
            <a routerLink="/admin/quotes" routerLinkActive="active">Quotes</a>
            <a routerLink="/admin/bookings" routerLinkActive="active">Bookings</a>
          }
        </nav>
        <div class="nav__user">
          <div>
            <strong>{{ auth.user()?.name }}</strong>
            <p class="muted tiny">{{ labels[role!] }}</p>
          </div>
          <button class="btn btn-ghost" type="button" (click)="logout()">Logout</button>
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

  constructor(public auth: AuthService, private router: Router) {}

  get role() {
    return this.auth.user()?.role;
  }

  get brandLink(): string {
    return this.auth.isAuthenticated() ? this.auth.homePath() : '/';
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
