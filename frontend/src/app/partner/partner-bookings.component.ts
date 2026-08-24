import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Booking } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';
import { PartnerFilterBarComponent } from './partner-filter-bar.component';
import { PartnerStatusTab, PartnerStatusTabsComponent } from './partner-status-tabs.component';

@Component({
  selector: 'app-partner-bookings',
  standalone: true,
  imports: [InrPipe, RouterLink, PartnerFilterBarComponent, PartnerStatusTabsComponent],
  template: `
    <section class="pbook">
      <header class="pdash-hero">
        <div>
          <h1>Bookings</h1>
          <p>Manage your confirmed venue bookings.</p>
        </div>
        <div class="pdash-hero__art" aria-hidden="true">
          <svg viewBox="0 0 220 160" role="presentation">
            <ellipse cx="160" cy="142" rx="40" ry="10" fill="#ead9b8" opacity=".45"/>
            <rect x="62" y="28" width="108" height="96" rx="14" fill="#fff" stroke="#e4d6c0"/>
            <rect x="62" y="28" width="108" height="26" fill="#c4a574"/>
            <g fill="#ead9b8">
              <rect x="80" y="68" width="16" height="16" rx="3"/>
              <rect x="104" y="68" width="16" height="16" rx="3"/>
              <rect x="128" y="68" width="16" height="16" rx="3"/>
              <rect x="80" y="90" width="16" height="16" rx="3"/>
              <rect x="104" y="90" width="16" height="16" rx="3"/>
            </g>
            <rect x="128" y="90" width="16" height="16" rx="3" fill="#c4a574"/>
            <path d="M28 118c10-22 30-16 36 0 8-16 26-12 28 6-18-4-32 10-36 22-14-6-26-8-28-28z" fill="#d8c4a2" opacity=".75"/>
          </svg>
        </div>
      </header>

      @if (loading) {
        <div class="pdash-kpis pdash-kpis--skel" aria-busy="true" aria-label="Loading bookings">
          <div></div><div></div><div></div><div></div>
        </div>
        <div class="pleads-board--skel"></div>
      } @else if (error && !bookings.length) {
        <div class="pleads-empty" role="alert">
          <h2>Unable to load bookings</h2>
          <p>Something went wrong while loading your bookings.</p>
          <button class="btn btn-primary" type="button" (click)="load()">Try Again</button>
        </div>
      } @else {
        <div class="pdash-kpis">
          <article class="pdash-kpi pdash-kpi--gold">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 3v4M16 3v4M3 10h18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Total Bookings</p>
            <strong>{{ bookings.length }}</strong>
            <small>All time</small>
          </article>
          <article class="pdash-kpi pdash-kpi--green">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Upcoming</p>
            <strong>{{ upcoming.length }}</strong>
            <small>Scheduled events</small>
          </article>
          <article class="pdash-kpi pdash-kpi--blue">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 12.5l2.6 2.5L16.5 9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></span>
            <p>Completed</p>
            <strong>{{ completed.length }}</strong>
            <small>Successfully hosted</small>
          </article>
          <article class="pdash-kpi pdash-kpi--red">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 9l6 6M15 9l-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Cancelled</p>
            <strong>{{ cancelled.length }}</strong>
            <small>Cancelled bookings</small>
          </article>
        </div>

        <section class="pleads-board">
          <app-partner-filter-bar
            label="Filter bookings"
            searchPlaceholder="Search by customer, event or venue..."
            [search]="search" (searchChange)="search = $event"
            [dateFrom]="dateFrom" (dateFromChange)="dateFrom = $event"
            [dateTo]="dateTo" (dateToChange)="dateTo = $event"
            [status]="statusFilter" (statusChange)="statusFilter = $event"
            [statusOptions]="statusOptions"
            [sort]="sort" (sortChange)="sort = $event"
            (filters)="clearFilters()"
          />
          <app-partner-status-tabs label="Booking status" [tabs]="tabs" [active]="tab" (activeChange)="tab = $event" />

          @if (notice) { <p class="notice">{{ notice }}</p> }
          @if (error) { <p class="error">{{ error }}</p> }

          @if (!bookings.length) {
            <div class="pleads-empty">
              <div class="pleads-empty__art" aria-hidden="true">
                <svg viewBox="0 0 180 130" role="presentation">
                  <ellipse cx="90" cy="114" rx="46" ry="10" fill="#ead9b8" opacity=".5"/>
                  <rect x="54" y="22" width="72" height="78" rx="10" fill="#fff" stroke="#e4d6c0"/>
                  <rect x="54" y="22" width="72" height="18" fill="#c4a574"/>
                  <rect x="66" y="52" width="14" height="14" rx="3" fill="#ead9b8"/>
                  <rect x="86" y="52" width="14" height="14" rx="3" fill="#c4a574"/>
                  <rect x="106" y="52" width="14" height="14" rx="3" fill="#ead9b8"/>
                </svg>
              </div>
              <h2>No bookings yet</h2>
              <p>Confirmed bookings will appear here once a customer accepts your quote.</p>
              <a class="btn btn-primary" routerLink="/partner/quotes">View Quotes</a>
            </div>
          } @else if (!filtered.length) {
            <div class="pleads-empty">
              <h2>No bookings match these filters</h2>
              <p>Try a different search, date range or status.</p>
              <button class="btn btn-ghost" type="button" (click)="clearFilters()">Reset filters</button>
            </div>
          } @else {
            <div class="pbook-list">
              @for (booking of filtered; track booking.id) {
                <article class="pbook-item">
                  <div class="pbook-item__who">
                    <p class="pleads-card__badge" [class.pbook-badge--upcoming]="bucket(booking) === 'upcoming'" [class.pbook-badge--completed]="bucket(booking) === 'completed'" [class.pbook-badge--cancelled]="bucket(booking) === 'cancelled'">{{ statusLabel(booking.status) }}</p>
                    <h2>{{ booking.customerName }}</h2>
                    <p>{{ labelFor(booking.eventType || 'Event') }} · {{ booking.venueName }}</p>
                  </div>
                  <dl class="pbook-item__meta">
                    <div>
                      <dt>Event date</dt>
                      <dd>{{ formatDate(booking.bookingDate) }}</dd>
                    </div>
                    <div>
                      <dt>Guests</dt>
                      <dd>{{ booking.guestCount ? booking.guestCount + ' guests' : '—' }}</dd>
                    </div>
                    <div>
                      <dt>Amount</dt>
                      <dd>{{ booking.bookingAmount | inr }}</dd>
                    </div>
                    <div>
                      <dt>Booked</dt>
                      <dd>{{ formatDate(booking.createdAt) }}</dd>
                    </div>
                  </dl>
                  <div class="pbook-item__actions">
                    @if (booking.status === 'CONFIRMED') {
                      <button class="btn btn-primary" type="button" (click)="complete(booking)" [disabled]="saving === booking.id">
                        {{ saving === booking.id ? 'Updating…' : 'Mark Event Completed' }}
                      </button>
                    } @else {
                      <span class="pbook-item__idle">{{ statusLabel(booking.status) }}</span>
                    }
                  </div>
                </article>
              }
            </div>
          }
        </section>
      }
    </section>
  `
})
export class PartnerBookingsComponent implements OnInit {
  bookings: Booking[] = [];
  error = '';
  notice = '';
  saving: number | null = null;
  loading = true;
  search = '';
  dateFrom = '';
  dateTo = '';
  statusFilter = '';
  sort = 'newest';
  tab = 'all';
  statusOptions = [
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  constructor(private marketplace: MarketplaceService) {}

  get cancelled(): Booking[] {
    return this.bookings.filter(item => item.status === 'CANCELLED');
  }

  get completed(): Booking[] {
    return this.bookings.filter(item => item.status === 'EVENT_COMPLETED' || item.status === 'SETTLED' || item.status === 'SETTLEMENT_PENDING');
  }

  get upcoming(): Booking[] {
    return this.bookings.filter(item => !this.cancelled.includes(item) && !this.completed.includes(item));
  }

  get tabs(): PartnerStatusTab[] {
    return [
      { id: 'all', label: 'All Bookings', count: this.bookings.length },
      { id: 'upcoming', label: 'Upcoming', count: this.upcoming.length },
      { id: 'completed', label: 'Completed', count: this.completed.length },
      { id: 'cancelled', label: 'Cancelled', count: this.cancelled.length }
    ];
  }

  get filtered(): Booking[] {
    const query = this.search.trim().toLowerCase();
    const list = this.bookings.filter(booking => {
      const kind = this.bucket(booking);
      if (this.tab !== 'all' && kind !== this.tab) return false;
      if (this.statusFilter && kind !== this.statusFilter) return false;
      const date = (booking.bookingDate || booking.createdAt || '').slice(0, 10);
      if (this.dateFrom && date < this.dateFrom) return false;
      if (this.dateTo && date > this.dateTo) return false;
      if (!query) return true;
      return [
        booking.customerName,
        booking.venueName,
        booking.eventType,
        this.labelFor(booking.eventType || '')
      ].some(value => String(value || '').toLowerCase().includes(query));
    });
    return list.sort((a, b) => {
      const created = (item: Booking) => item.createdAt || '';
      const event = (item: Booking) => item.bookingDate || item.createdAt || '';
      if (this.sort === 'oldest') return created(a).localeCompare(created(b));
      if (this.sort === 'event') return event(a).localeCompare(event(b));
      return created(b).localeCompare(created(a));
    });
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.marketplace.partnerBookings().subscribe({
      next: res => {
        this.bookings = res.data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load bookings.';
        this.loading = false;
      }
    });
  }

  complete(booking: Booking): void {
    this.saving = booking.id;
    this.error = '';
    this.notice = '';
    this.marketplace.completeBooking(booking.id).subscribe({
      next: res => {
        this.notice = 'Event marked completed. Held balance is now available.';
        this.saving = null;
        this.bookings = this.bookings.map(item => item.id === res.data.id ? res.data : item);
      },
      error: () => {
        this.error = 'Unable to update this booking.';
        this.saving = null;
      }
    });
  }

  bucket(booking: Booking): 'upcoming' | 'completed' | 'cancelled' {
    if (booking.status === 'CANCELLED') return 'cancelled';
    if (booking.status === 'EVENT_COMPLETED' || booking.status === 'SETTLED' || booking.status === 'SETTLEMENT_PENDING') {
      return 'completed';
    }
    return 'upcoming';
  }

  statusLabel(status: string): string {
    return status.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  }

  labelFor(type: string): string {
    return type.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  }

  formatDate(value?: string): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  clearFilters(): void {
    this.search = '';
    this.dateFrom = '';
    this.dateTo = '';
    this.statusFilter = '';
    this.sort = 'newest';
    this.tab = 'all';
  }
}
