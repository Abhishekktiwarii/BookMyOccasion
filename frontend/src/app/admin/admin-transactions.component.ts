import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { WalletTransaction } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-transactions',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, InrPipe],
  template: `
    <section class="admin-page">
      <p class="eyebrow">Finance</p>
      <h1>Wallet transactions</h1>
      <nav class="admin-subnav" aria-label="Finance">
        <a routerLink="/admin/finance">Overview</a>
        <a routerLink="/admin/wallets">Wallets</a>
        <a routerLink="/admin/transactions" routerLinkActive="active">Transactions</a>
      </nav>
      <div class="toolbar">
        <button class="btn" [class.btn-primary]="type === 'all'" [class.btn-ghost]="type !== 'all'" type="button" (click)="type = 'all'">All</button>
        @for (item of types; track item) {
          <button class="btn" [class.btn-primary]="type === item" [class.btn-ghost]="type !== item" type="button" (click)="type = item">{{ item }}</button>
        }
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ID</th><th>Venue</th><th>Booking</th><th>Type</th><th>Amount</th><th>Status</th><th>Date</th>
            </tr>
          </thead>
          <tbody>
            @for (item of filtered; track item.id) {
              <tr>
                <td><a [routerLink]="['/admin/transactions', item.id]">#{{ item.id }}</a></td>
                <td>{{ item.venueName }}</td>
                <td>
                  @if (item.bookingId) {
                    <a [routerLink]="['/admin/bookings', item.bookingId]">#{{ item.bookingId }}</a>
                  } @else { — }
                </td>
                <td>{{ item.transactionType }}</td>
                <td>{{ item.amount | inr }}</td>
                <td>{{ item.status }}</td>
                <td>{{ format(item.createdAt) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class AdminTransactionsComponent implements OnInit {
  rows: WalletTransaction[] = [];
  type = 'all';
  types = ['BOOKING_HOLD', 'COMMISSION_DEDUCTION', 'RELEASE', 'WITHDRAWAL'];

  constructor(private marketplace: MarketplaceService) {}

  get filtered(): WalletTransaction[] {
    return this.rows.filter(item => this.type === 'all' || item.transactionType === this.type);
  }

  ngOnInit(): void {
    this.marketplace.adminTransactions().subscribe(res => this.rows = res.data || []);
  }

  format(value?: string): string {
    return value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  }
}
