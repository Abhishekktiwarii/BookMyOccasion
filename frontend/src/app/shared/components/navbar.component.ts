import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Role } from '../../core/models/models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="nav">
      <a routerLink="/" class="brand">BookMyOccasion</a>
      <nav class="nav__links">
        @if (role === 'CUSTOMER') {
          <a routerLink="/find-venue" routerLinkActive="active">Find My Venue</a>
          <a routerLink="/enquiries" routerLinkActive="active">My Enquiries</a>
          <a routerLink="/quotes" routerLinkActive="active">Quotes</a>
          <a routerLink="/bookings" routerLinkActive="active">Bookings</a>
          <a routerLink="/compare" routerLinkActive="active">Compare</a>
        }
        @if (role === 'VENUE_PARTNER') {
          <a routerLink="/partner" routerLinkActive="active">Dashboard</a>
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
          <p class="muted tiny">{{ auth.user()?.role }}</p>
        </div>
        <select class="select select-sm" [value]="role" (change)="switchRole($any($event.target).value)">
          <option value="CUSTOMER">Customer</option>
          <option value="VENUE_PARTNER">Venue Partner</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>
    </header>
  `
})
export class NavbarComponent implements OnInit {
  role: Role = 'CUSTOMER';

  constructor(public auth: AuthService) {}

  ngOnInit(): void {
    this.role = this.auth.user()?.role || 'CUSTOMER';
  }

  switchRole(role: Role): void {
    this.auth.login({ role }).subscribe(() => {
      this.role = role;
      const paths: Record<Role, string> = {
        CUSTOMER: '/',
        VENUE_PARTNER: '/partner',
        ADMIN: '/admin'
      };
      window.location.assign(paths[role]);
    });
  }
}
