import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Quote } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';
import { PartnerFilterBarComponent } from './partner-filter-bar.component';
import { PartnerStatusTab, PartnerStatusTabsComponent } from './partner-status-tabs.component';

@Component({
  selector: 'app-partner-quotes',
  standalone: true,
  imports: [InrPipe, RouterLink, PartnerFilterBarComponent, PartnerStatusTabsComponent],
  template: `
    <section class="pquotes">
      <header class="pdash-hero">
        <div>
          <h1>Quotes sent</h1>
          <p>Track the quotes you’ve sent to customers.</p>
        </div>
        <div class="pdash-hero__art" aria-hidden="true">
          <svg viewBox="0 0 220 160" role="presentation">
            <ellipse cx="160" cy="142" rx="40" ry="10" fill="#ead9b8" opacity=".45"/>
            <rect x="70" y="30" width="92" height="88" rx="12" fill="#fff" stroke="#e4d6c0"/>
            <path d="M70 46l46 28 46-28" fill="none" stroke="#c4a574" stroke-width="2.4"/>
            <path d="M78 102h36" stroke="#ead9b8" stroke-width="4" stroke-linecap="round"/>
            <circle cx="148" cy="108" r="16" fill="#f7f1e8" stroke="#c4a574"/>
            <path d="M142 108l5 5 10-10" fill="none" stroke="#b0893e" stroke-width="2"/>
            <path d="M28 118c10-22 30-16 36 0 8-16 26-12 28 6-18-4-32 10-36 22-14-6-26-8-28-28z" fill="#d8c4a2" opacity=".75"/>
          </svg>
        </div>
      </header>

      @if (loading) {
        <div class="pdash-kpis pdash-kpis--skel" aria-busy="true" aria-label="Loading quotes">
          <div></div><div></div><div></div><div></div>
        </div>
        <div class="pleads-board--skel"></div>
      } @else if (error && !quotes.length) {
        <div class="pleads-empty" role="alert">
          <h2>Unable to load quotes</h2>
          <p>Something went wrong while loading your quotes.</p>
          <button class="btn btn-primary" type="button" (click)="load()">Try Again</button>
        </div>
      } @else {
        <div class="pdash-kpis">
          <article class="pdash-kpi pdash-kpi--gold">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Total Quotes Sent</p>
            <strong>{{ quotes.length }}</strong>
            <small>All time</small>
          </article>
          <article class="pdash-kpi pdash-kpi--green">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Pending Response</p>
            <strong>{{ pending.length }}</strong>
            <small>Awaiting customer</small>
          </article>
          <article class="pdash-kpi pdash-kpi--purple">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 12.5l2.6 2.5L16.5 9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></span>
            <p>Accepted Quotes</p>
            <strong>{{ booked.length }}</strong>
            <small>Converted to bookings</small>
          </article>
          <article class="pdash-kpi pdash-kpi--red">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 9l6 6M15 9l-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Declined Quotes</p>
            <strong>{{ declined.length }}</strong>
            <small>Not accepted</small>
          </article>
        </div>

        <section class="pleads-board">
          <app-partner-filter-bar
            label="Filter quotes"
            searchPlaceholder="Search by customer, event or city..."
            [search]="search" (searchChange)="search = $event"
            [dateFrom]="dateFrom" (dateFromChange)="dateFrom = $event"
            [dateTo]="dateTo" (dateToChange)="dateTo = $event"
            [status]="statusFilter" (statusChange)="statusFilter = $event"
            [statusOptions]="statusOptions"
            [sort]="sort" (sortChange)="sort = $event"
            (filters)="clearFilters()"
          />
          <app-partner-status-tabs label="Quote status" [tabs]="tabs" [active]="tab" (activeChange)="tab = $event" />

          @if (error) { <p class="error">{{ error }}</p> }

          @if (!quotes.length) {
            <div class="pleads-empty">
              <div class="pleads-empty__art" aria-hidden="true">
                <svg viewBox="0 0 180 130" role="presentation">
                  <ellipse cx="90" cy="114" rx="46" ry="10" fill="#ead9b8" opacity=".5"/>
                  <rect x="48" y="28" width="84" height="64" rx="10" fill="#fff" stroke="#e4d6c0"/>
                  <path d="M48 42l42 26 42-26" fill="none" stroke="#c4a574" stroke-width="2"/>
                </svg>
              </div>
              <h2>No quotes sent yet</h2>
              <p>Create and send quotes to customers. They’ll appear here for tracking.</p>
              <a class="btn btn-primary" routerLink="/partner/leads">Create New Quote</a>
            </div>
          } @else if (!filtered.length) {
            <div class="pleads-empty">
              <h2>No quotes match these filters</h2>
              <p>Try a different search, date range or status.</p>
              <button class="btn btn-ghost" type="button" (click)="clearFilters()">Reset filters</button>
            </div>
          } @else {
            <div class="pbook-list">
              @for (quote of filtered; track quote.id) {
                <article class="pbook-item">
                  <div class="pbook-item__who">
                    <p class="pleads-card__badge" [class.pquote-badge--pending]="bucket(quote) === 'pending'" [class.pquote-badge--accepted]="bucket(quote) === 'accepted'" [class.pquote-badge--declined]="bucket(quote) === 'declined'" [class.pquote-badge--expired]="bucket(quote) === 'expired'">{{ statusLabel(quote) }}</p>
                    <h2>{{ quote.customerName }}</h2>
                    <p>{{ labelFor(quote.eventType || 'Event') }}@if (quote.guestCount) { · {{ quote.guestCount }} guests } · {{ quote.city || quote.venueCity }}</p>
                  </div>
                  <dl class="pbook-item__meta">
                    <div>
                      <dt>Venue</dt>
                      <dd>{{ quote.venueName }}</dd>
                    </div>
                    <div>
                      <dt>Event date</dt>
                      <dd>{{ formatDate(quote.eventDate) }}</dd>
                    </div>
                    <div>
                      <dt>Amount</dt>
                      <dd>{{ quote.totalAmount | inr }}</dd>
                    </div>
                    <div>
                      <dt>Sent</dt>
                      <dd>{{ formatDate(quote.createdAt) }}</dd>
                    </div>
                  </dl>
                  <div class="pbook-item__actions">
                    <a class="btn btn-ghost" [routerLink]="['/partner/leads', quote.leadId]">View Lead</a>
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
export class PartnerQuotesComponent implements OnInit {
  quotes: Quote[] = [];
  loading = true;
  error = '';
  search = '';
  dateFrom = '';
  dateTo = '';
  statusFilter = '';
  sort = 'newest';
  tab = 'all';
  statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'declined', label: 'Declined' },
    { value: 'expired', label: 'Expired' }
  ];

  constructor(private marketplace: MarketplaceService) {}

  get pending(): Quote[] {
    return this.quotes.filter(item => this.bucket(item) === 'pending');
  }

  get booked(): Quote[] {
    return this.quotes.filter(item => item.status === 'BOOKED');
  }

  get accepted(): Quote[] {
    return this.quotes.filter(item => this.bucket(item) === 'accepted');
  }

  get declined(): Quote[] {
    return this.quotes.filter(item => this.bucket(item) === 'declined');
  }

  get expired(): Quote[] {
    return this.quotes.filter(item => this.bucket(item) === 'expired');
  }

  get tabs(): PartnerStatusTab[] {
    return [
      { id: 'all', label: 'All Quotes', count: this.quotes.length },
      { id: 'pending', label: 'Pending', count: this.pending.length },
      { id: 'accepted', label: 'Accepted', count: this.accepted.length },
      { id: 'declined', label: 'Declined', count: this.declined.length },
      { id: 'expired', label: 'Expired', count: this.expired.length }
    ];
  }

  get filtered(): Quote[] {
    const query = this.search.trim().toLowerCase();
    const list = this.quotes.filter(quote => {
      const kind = this.bucket(quote);
      if (this.tab !== 'all' && kind !== this.tab) return false;
      if (this.statusFilter && kind !== this.statusFilter) return false;
      const date = (quote.eventDate || quote.createdAt || '').slice(0, 10);
      if (this.dateFrom && date < this.dateFrom) return false;
      if (this.dateTo && date > this.dateTo) return false;
      if (!query) return true;
      return [quote.customerName, quote.venueName, quote.eventType, quote.city, quote.venueCity, this.labelFor(quote.eventType || '')]
        .some(value => String(value || '').toLowerCase().includes(query));
    });
    return list.sort((a, b) => {
      const created = (item: Quote) => item.createdAt || '';
      const event = (item: Quote) => item.eventDate || item.createdAt || '';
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
    this.marketplace.myQuotes().subscribe({
      next: res => {
        this.quotes = res.data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load quotes.';
        this.loading = false;
      }
    });
  }

  bucket(quote: Quote): 'pending' | 'accepted' | 'declined' | 'expired' {
    if (quote.expired || quote.status === 'EXPIRED') return 'expired';
    if (quote.status === 'REJECTED') return 'declined';
    if (quote.status === 'BOOKED' || quote.status === 'SELECTED') return 'accepted';
    return 'pending';
  }

  statusLabel(quote: Quote): string {
    if (this.bucket(quote) === 'expired') return 'Expired';
    if (quote.status === 'SELECTED') return 'Accepted';
    if (quote.status === 'BOOKED') return 'Booked';
    if (quote.status === 'REJECTED') return 'Declined';
    return 'Pending';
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
