import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Booking } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

const STATUSES = ['CONFIRMED', 'EVENT_COMPLETED', 'CANCELLED', 'SETTLEMENT_PENDING', 'SETTLED'];

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="admin-page">
      <h1>Bookings</h1>
      <div class="toolbar">
        <button class="btn" [class.btn-primary]="status === 'all'" [class.btn-ghost]="status !== 'all'" type="button" (click)="status = 'all'">All</button>
        @for (item of statuses; track item) {
          <button class="btn" [class.btn-primary]="status === item" [class.btn-ghost]="status !== item" type="button" (click)="status = item">{{ item }}</button>
        }
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Booking</th><th>Customer</th><th>Venue</th><th>Event</th><th>Date</th>
              <th>Value</th><th>Paid</th><th>Commission</th><th>Held</th>
              <th>Status</th><th>Payment</th><th>Created</th>
            </tr>
          </thead>
          <tbody>
            @for (item of filtered; track item.id) {
              <tr>
                <td><a [routerLink]="['/admin/bookings', item.id]">#{{ item.id }}</a></td>
                <td>{{ item.customerName }}</td>
                <td>{{ item.venueName }}</td>
                <td>{{ item.eventType }}</td>
                <td>{{ item.bookingDate }}</td>
                <td>{{ (item.totalVenueValue || item.bookingAmount) | inr }}</td>
                <td>{{ item.amountPaid | inr }}</td>
                <td>{{ (item.manchCommission ?? item.platformCommission) | inr }}</td>
                <td>{{ item.venueHeldAmount | inr }}</td>
                <td><span class="admin-badge">{{ item.status }}</span></td>
                <td>{{ item.paymentTypeLabel || item.paymentType }}</td>
                <td>{{ format(item.createdAt) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class AdminBookingsComponent implements OnInit {
  rows: Booking[] = [];
  status = 'all';
  statuses = STATUSES;

  constructor(private marketplace: MarketplaceService) {}

  get filtered(): Booking[] {
    return this.rows.filter(item => this.status === 'all' || item.status === this.status);
  }

  ngOnInit(): void {
    this.marketplace.adminBookings().subscribe(res => this.rows = res.data || []);
  }

  format(value?: string): string {
    return value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  }
}
