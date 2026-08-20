import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin-shell" [class.is-nav-open]="open">
      <button class="admin-menu btn btn-ghost" type="button" (click)="open = !open">{{ open ? 'Close' : 'Menu' }}</button>
      <div class="admin-backdrop" (click)="open = false"></div>
      <aside class="admin-sidebar">
        <p class="eyebrow">Operations</p>
        <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="open = false">Dashboard</a>
        <p class="admin-nav-label">Marketplace</p>
        <a routerLink="/admin/venues" routerLinkActive="active" (click)="open = false">Venues</a>
        <a routerLink="/admin/customers" routerLinkActive="active" (click)="open = false">Customers</a>
        <a routerLink="/admin/leads" routerLinkActive="active" (click)="open = false">Leads</a>
        <a routerLink="/admin/quotes" routerLinkActive="active" (click)="open = false">Quotes</a>
        <a routerLink="/admin/bookings" routerLinkActive="active" (click)="open = false">Bookings</a>
        <p class="admin-nav-label">Finance</p>
        <a routerLink="/admin/finance" routerLinkActive="active" (click)="open = false">Financial Overview</a>
        <a routerLink="/admin/wallets" routerLinkActive="active" (click)="open = false">Wallets</a>
        <a routerLink="/admin/transactions" routerLinkActive="active" (click)="open = false">Transactions</a>
        <p class="admin-nav-label">Trust</p>
        <a routerLink="/admin/reviews" routerLinkActive="active" (click)="open = false">Reviews</a>
        <a routerLink="/admin/venues" [queryParams]="{ verified: 'false' }" (click)="open = false">Venue Verification</a>
      </aside>
      <div class="admin-main">
        <router-outlet />
      </div>
    </div>
  `
})
export class AdminLayoutComponent {
  open = false;
}
