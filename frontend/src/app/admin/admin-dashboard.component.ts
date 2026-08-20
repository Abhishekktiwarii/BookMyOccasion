import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminDashboard } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="admin-page">
      <p class="eyebrow">Admin</p>
      <h1>Marketplace control center</h1>
      @if (error) { <p class="error">{{ error }}</p> }
      <div class="metrics">
        <article class="metric"><span>Customers</span><strong>{{ stats?.totalCustomers || 0 }}</strong></article>
        <article class="metric"><span>Venues</span><strong>{{ stats?.totalVenues || 0 }}</strong></article>
        <article class="metric"><span>Active leads</span><strong>{{ stats?.activeLeads || 0 }}</strong></article>
        <article class="metric"><span>Quotes</span><strong>{{ stats?.totalQuotes || 0 }}</strong></article>
        <article class="metric"><span>Bookings</span><strong>{{ stats?.totalBookings || 0 }}</strong></article>
      </div>
      <h2>Financials</h2>
      <div class="metrics">
        <article class="metric"><span>Total GMV</span><strong>{{ (stats?.gmv ?? stats?.totalGmv) | inr:true }}</strong><p class="muted tiny">{{ (stats?.gmv ?? stats?.totalGmv) | inr }}</p></article>
        <article class="metric"><span>Manch revenue</span><strong>{{ (stats?.manchRevenue ?? stats?.platformRevenue) | inr:true }}</strong><p class="muted tiny">{{ (stats?.manchRevenue ?? stats?.platformRevenue) | inr }}</p></article>
        <article class="metric"><span>Customer payments</span><strong>{{ stats?.customerPayments | inr:true }}</strong></article>
        <article class="metric"><span>Held balance</span><strong>{{ stats?.heldBalance | inr:true }}</strong></article>
        <article class="metric"><span>Released</span><strong>{{ stats?.releasedBalance | inr:true }}</strong></article>
        <article class="metric"><span>Withdrawals</span><strong>{{ stats?.withdrawals | inr:true }}</strong></article>
      </div>

      <section class="card">
        <h2>Marketplace insights</h2>
        @if (!stats?.insights?.enoughData) {
          <p class="muted">{{ stats?.insights?.message || 'Not enough data yet.' }}</p>
        }
        <dl class="success-meta">
          <div><dt>Most active city</dt><dd>{{ stats?.insights?.mostActiveCity || 'Not enough data yet.' }}</dd></div>
          <div><dt>Most booked venue</dt><dd>{{ stats?.insights?.mostBookedVenue || 'Not enough data yet.' }}</dd></div>
          <div><dt>Average booking value</dt><dd>{{ stats?.insights?.averageBookingValue | inr }}</dd></div>
          <div><dt>Average quote value</dt><dd>{{ stats?.insights?.averageQuoteValue | inr }}</dd></div>
          <div><dt>Lead → Quote</dt><dd>{{ pct(stats?.insights?.leadToQuotePercent) }}</dd></div>
          <div><dt>Quote → Booking</dt><dd>{{ pct(stats?.insights?.quoteToBookingPercent) }}</dd></div>
        </dl>
      </section>

      @if (stats?.monthly?.length) {
        <section class="card">
          <h2>GMV and bookings over time</h2>
          <div class="admin-bars">
            @for (row of stats!.monthly!; track row.label) {
              <div class="admin-bar">
                <span>{{ row.label }}</span>
                <i [style.width.%]="barWidth(row.gmv, maxGmv)"></i>
                <em>{{ row.gmv | inr:true }} · {{ row.bookings }} bookings</em>
              </div>
            }
          </div>
        </section>
      }

      @if (stats?.bookingStatusCounts?.length) {
        <section class="card">
          <h2>Booking status</h2>
          <div class="admin-bars">
            @for (row of stats!.bookingStatusCounts!; track row.status) {
              <div class="admin-bar">
                <span>{{ row.status }}</span>
                <i [style.width.%]="barWidth(row.count, maxStatus)"></i>
                <em>{{ row.count }}</em>
              </div>
            }
          </div>
        </section>
      }

      <div class="toolbar">
        <a routerLink="/admin/venues" class="btn btn-primary">Manage venues</a>
        <a routerLink="/admin/bookings" class="btn btn-ghost">Bookings</a>
        <a routerLink="/admin/wallets" class="btn btn-ghost">Wallets</a>
      </div>
    </section>
  `
})
export class AdminDashboardComponent implements OnInit {
  stats?: AdminDashboard;
  error = '';

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.marketplace.adminDashboard().subscribe({
      next: res => this.stats = res.data,
      error: err => this.error = err.message
    });
  }

  get maxGmv(): number {
    return Math.max(1, ...(this.stats?.monthly || []).map(item => item.gmv || 0));
  }

  get maxStatus(): number {
    return Math.max(1, ...(this.stats?.bookingStatusCounts || []).map(item => item.count || 0));
  }

  barWidth(value: number, max: number): number {
    return Math.max(4, Math.round((value / max) * 100));
  }

  pct(value?: number | null): string {
    return value == null ? 'Not enough data yet.' : `${value}%`;
  }
}
