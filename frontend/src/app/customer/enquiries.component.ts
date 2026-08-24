import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Booking, EVENT_TYPES, EventRequirement, EventType, Lead, Quote } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { RequirementService } from '../core/services/requirement.service';

type EnquiryKind = 'converted' | 'quotes-received' | 'quotes-pending' | 'brief-saved';

@Component({
  selector: 'app-enquiries',
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `
    <section class="enquiries-page">
      <header class="enq-hero">
        <div>
          <h1>My Enquiries</h1>
          <p>Track the event briefs you’ve shared with venue partners.</p>
        </div>
        <div class="enq-hero__art" aria-hidden="true">
          <svg viewBox="0 0 220 168" role="presentation">
            <ellipse cx="164" cy="148" rx="40" ry="10" fill="#ead9b8" opacity=".45"/>
            <rect x="78" y="28" width="92" height="112" rx="12" fill="#fff" stroke="#e4d6c0"/>
            <rect x="78" y="28" width="92" height="22" fill="#c4a574"/>
            <path d="M96 68h56M96 86h56M96 104h36" stroke="#ead9b8" stroke-width="4" stroke-linecap="round"/>
            <circle cx="88" cy="68" r="4" fill="#c4a574"/>
            <circle cx="88" cy="86" r="4" fill="#c4a574"/>
            <path d="M28 118c10-24 30-18 36-2 10-18 28-12 30 8-20-6-34 10-38 24-14-6-26-8-28-30z" fill="#d8c4a2" opacity=".75"/>
            <path d="M186 42c12 8 10 26-4 32 16 2 20 18 6 26-16-10-34-4-40 10 6-24 20-40 38-68z" fill="#c4a574" opacity=".32"/>
          </svg>
        </div>
      </header>

      @if (loading) {
        <div class="enq-stats enq-stats--skeleton" aria-hidden="true">
          <div></div><div></div><div></div><div></div>
        </div>
        <div class="enq-toolbar enq-toolbar--skeleton" aria-hidden="true"></div>
        <div class="enq-grid" aria-busy="true" aria-label="Loading enquiries">
          <article class="enq-skel"></article>
          <article class="enq-skel"></article>
          <article class="enq-skel"></article>
          <article class="enq-skel"></article>
        </div>
      } @else if (error) {
        <div class="enq-empty" role="alert">
          <h2>Unable to load your enquiries</h2>
          <p>Please try again.</p>
          <button class="btn btn-primary" type="button" (click)="load()">Retry</button>
        </div>
      } @else if (!requirements.length) {
        <div class="enq-empty">
          <div class="enq-empty__art" aria-hidden="true">
            <svg viewBox="0 0 180 140" role="presentation">
              <ellipse cx="90" cy="122" rx="48" ry="10" fill="#ead9b8" opacity=".5"/>
              <rect x="52" y="28" width="76" height="82" rx="12" fill="#fff" stroke="#e4d6c0"/>
              <circle cx="118" cy="86" r="18" fill="#f7f1e8" stroke="#c4a574"/>
              <circle cx="118" cy="86" r="8" fill="none" stroke="#b0893e" stroke-width="2"/>
              <path d="M124 94l10 10" stroke="#b0893e" stroke-width="2.2" stroke-linecap="round"/>
            </svg>
          </div>
          <h2>No enquiries yet</h2>
          <p>Tell us about your event and we'll help you find the right venues.</p>
          <a class="btn btn-primary" routerLink="/find-venue">Find My Venue <span aria-hidden="true">→</span></a>
        </div>
      } @else {
        <div class="enq-stats">
          <article class="enq-stat enq-stat--gold">
            <span class="enq-stat__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 8h8M8 12h8M8 16h5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
            </span>
            <p>Total Enquiries</p>
            <strong>{{ requirements.length }}</strong>
            <small>All time</small>
          </article>
          <article class="enq-stat enq-stat--green">
            <span class="enq-stat__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M6 4h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 4v6h6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
            </span>
            <p>Briefs Saved</p>
            <strong>{{ count('brief-saved') }}</strong>
            <small>Enquiries saved</small>
          </article>
          <article class="enq-stat enq-stat--blue">
            <span class="enq-stat__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
            </span>
            <p>Quotes Pending</p>
            <strong>{{ count('quotes-pending') }}</strong>
            <small>Awaiting responses</small>
          </article>
          <article class="enq-stat enq-stat--purple">
            <span class="enq-stat__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M12 3l2.1 6.4H21l-5.4 3.9 2.1 6.4L12 16.8 6.3 19.7l2.1-6.4L3 9.4h6.9z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
            </span>
            <p>Converted</p>
            <strong>{{ count('converted') }}</strong>
            <small>Bookings made</small>
          </article>
        </div>

        <form class="enq-toolbar" (submit)="$event.preventDefault()" aria-label="Filter enquiries">
          <label class="enq-search">
            <span class="sr-only">Search by event type, city or date</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 16l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            <input type="search" [(ngModel)]="search" name="search" placeholder="Search by event type, city or date" />
          </label>
          <label class="enq-field">
            <span class="sr-only">Filter by event</span>
            <select [(ngModel)]="eventFilter" name="eventFilter">
              <option value="">All Events</option>
              @for (type of eventTypes; track type) {
                <option [value]="type">{{ labelFor(type) }}</option>
              }
            </select>
          </label>
          <label class="enq-field">
            <span class="sr-only">Filter by status</span>
            <select [(ngModel)]="statusFilter" name="statusFilter">
              <option value="">All Status</option>
              <option value="quotes-received">Quotes Received</option>
              <option value="quotes-pending">Quotes Pending</option>
              <option value="brief-saved">Brief Saved</option>
              <option value="converted">Converted</option>
            </select>
          </label>
          <label class="enq-date">
            <span class="sr-only">Start date</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 3v4M16 3v4M3 10h18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
            <input type="date" [(ngModel)]="dateFrom" name="dateFrom" aria-label="Start date" />
          </label>
          <label class="enq-date">
            <span class="sr-only">End date</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 3v4M16 3v4M3 10h18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
            <input type="date" [(ngModel)]="dateTo" name="dateTo" aria-label="End date" />
          </label>
          <label class="enq-sort">
            <span class="sr-only">Sort</span>
            <select [(ngModel)]="sort" name="sort">
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="event">Event Date</option>
            </select>
          </label>
          <button class="btn btn-ghost enq-filter-btn" type="button" (click)="resetFilters()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            Filters
          </button>
        </form>

        @if (!filtered.length) {
          <div class="enq-empty enq-empty--filter">
            <h2>No matching enquiries</h2>
            <p>Try a different search or clear the filters.</p>
          </div>
        } @else {
          <div class="enq-grid">
            @for (item of filtered; track item.id) {
              <article class="enq-card">
                <div class="enq-card__main">
                  <header class="enq-card__head">
                    <div class="enq-card__title">
                      <span class="enq-card__icon" aria-hidden="true">
                        @switch (item.eventType) {
                          @case ('BIRTHDAY') {
                            <svg viewBox="0 0 24 24"><path d="M7 11c2-4 3-7 5-7s3 3 5 7H7z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 11h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                          }
                          @case ('ANNIVERSARY') {
                            <svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                          }
                          @case ('CORPORATE') {
                            <svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                          }
                          @default {
                            <svg viewBox="0 0 24 24"><circle cx="9" cy="14" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="15" cy="14" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                          }
                        }
                      </span>
                      <div>
                        <h2>{{ labelFor(item.eventType) }}</h2>
                        @if (preferred(item.id)) {
                          <p class="enq-preferred">★ Preferred</p>
                        }
                      </div>
                    </div>
                    <span class="enq-badge" [class]="'enq-badge enq-badge--' + kind(item)">{{ statusLabel(item) }}</span>
                  </header>

                  <p class="enq-location">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="9" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                    {{ item.city }}
                  </p>

                  <div class="enq-facts">
                    <div>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 3v4M16 3v4M3 10h18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                      <strong>{{ formatDate(item.eventDate) }}</strong>
                      <span>Event Date</span>
                    </div>
                    <div>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.8 19a5.2 5.2 0 0 1 10.4 0M16 9a3 3 0 1 1 0 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                      <strong>{{ item.guestCount }} Guests</strong>
                      <span>Guests</span>
                    </div>
                    <div>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h7.5a3.5 3.5 0 0 1 0 7H9m0 0h6.5A3.5 3.5 0 0 1 16 21H7M9 3v18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                      <strong>{{ compact(item.minBudget) }} – {{ compact(item.maxBudget) }}</strong>
                      <span>Budget</span>
                    </div>
                  </div>
                </div>

                <aside class="enq-card__aside">
                  @if (quoteCount(item.id)) {
                    <strong>{{ quoteCount(item.id) }} Quote{{ quoteCount(item.id) === 1 ? '' : 's' }}</strong>
                    <a routerLink="/customer/quotes">View quotes <span aria-hidden="true">→</span></a>
                  } @else if (venueCount(item.id)) {
                    <strong>{{ venueCount(item.id) }} Venue{{ venueCount(item.id) === 1 ? '' : 's' }}</strong>
                    <span>Shortlisted</span>
                  }
                </aside>

                <footer class="enq-card__foot">
                  <p>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                    <span>{{ statusLabel(item) }}</span>
                    @if (item.createdAt) {
                      <span class="enq-time">{{ relative(item.createdAt) }}</span>
                    }
                  </p>
                  <a class="enq-details" [routerLink]="['/customer/enquiries', item.id]">View Details</a>
                </footer>
              </article>
            }
          </div>
        }

        <aside class="enq-help">
          <div class="enq-help__copy">
            <span class="enq-help__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 1 1 16 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3" y="13" width="5" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="16" y="13" width="5" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
            </span>
            <div>
              <strong>Need help with your enquiries?</strong>
              <p>Our event experts are here to help you find the perfect venue.</p>
            </div>
          </div>
          <div class="enq-help__actions">
            <a class="btn btn-ghost" href="mailto:hello@manch.live">Talk to an Expert</a>
            <a class="btn btn-primary" routerLink="/find-venue">Find My Venue <span aria-hidden="true">→</span></a>
          </div>
        </aside>
      }
    </section>
  `
})
export class EnquiriesComponent implements OnInit {
  eventTypes = EVENT_TYPES;
  requirements: EventRequirement[] = [];
  leads: Lead[] = [];
  quotes: Quote[] = [];
  bookings: Booking[] = [];
  loading = true;
  error = '';
  search = '';
  eventFilter = '';
  statusFilter = '';
  dateFrom = '';
  dateTo = '';
  sort: 'newest' | 'oldest' | 'event' = 'newest';

  constructor(
    private marketplace: MarketplaceService,
    private requirementService: RequirementService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  resetFilters(): void {
    this.search = '';
    this.eventFilter = '';
    this.statusFilter = '';
    this.dateFrom = '';
    this.dateTo = '';
    this.sort = 'newest';
  }

  get filtered(): EventRequirement[] {
    const query = this.search.trim().toLowerCase();
    const list = this.requirements.filter(item => {
      if (this.eventFilter && item.eventType !== this.eventFilter) return false;
      if (this.statusFilter && this.kind(item) !== this.statusFilter) return false;
      if (this.dateFrom && item.eventDate < this.dateFrom) return false;
      if (this.dateTo && item.eventDate > this.dateTo) return false;
      if (!query) return true;
      return [
        this.labelFor(item.eventType),
        item.eventType,
        item.city,
        item.eventDate,
        this.formatDate(item.eventDate)
      ].some(value => String(value).toLowerCase().includes(query));
    });
    return list.sort((a, b) => {
      if (this.sort === 'event') return a.eventDate.localeCompare(b.eventDate);
      const left = a.createdAt || a.eventDate;
      const right = b.createdAt || b.eventDate;
      return this.sort === 'oldest' ? left.localeCompare(right) : right.localeCompare(left);
    });
  }

  load(): void {
    this.loading = true;
    this.error = '';
    const user = this.auth.user();
    const empty = of({ data: [] });
    forkJoin({
      requirements: this.requirementService.mine(),
      leads: user ? this.marketplace.customerLeads(user.id).pipe(catchError(() => empty)) : empty,
      quotes: user ? this.marketplace.quotesForCustomer(user.id).pipe(catchError(() => empty)) : empty,
      bookings: user ? this.marketplace.customerBookings(user.id).pipe(catchError(() => empty)) : empty
    }).subscribe({
      next: res => {
        this.requirements = res.requirements.data || [];
        this.leads = (res.leads.data || []) as Lead[];
        this.quotes = (res.quotes.data || []) as Quote[];
        this.bookings = (res.bookings.data || []) as Booking[];
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load your enquiries.';
        this.loading = false;
      }
    });
  }

  kind(item: EventRequirement): EnquiryKind {
    if (item.status === 'BOOKED' || this.bookings.some(booking => booking.eventRequirementId === item.id && booking.status !== 'CANCELLED')) {
      return 'converted';
    }
    if (this.quotes.some(quote => quote.requirementId === item.id)) {
      return 'quotes-received';
    }
    if (this.leads.some(lead => lead.requirementId === item.id) || item.status === 'QUOTES_REQUESTED') {
      return 'quotes-pending';
    }
    return 'brief-saved';
  }

  statusLabel(item: EventRequirement): string {
    const kind = this.kind(item);
    if (kind === 'converted') return 'Converted';
    if (kind === 'quotes-received') return 'Quotes Received';
    if (kind === 'quotes-pending') return 'Quotes Pending';
    return 'Brief Saved';
  }

  count(kind: EnquiryKind): number {
    return this.requirements.filter(item => this.kind(item) === kind).length;
  }

  quoteCount(requirementId: number): number {
    return this.quotes.filter(item => item.requirementId === requirementId).length;
  }

  venueCount(requirementId: number): number {
    return this.leads.filter(item => item.requirementId === requirementId).length;
  }

  preferred(requirementId: number): boolean {
    return this.leads.some(item => item.requirementId === requirementId && item.preferred);
  }

  labelFor(type: string | EventType): string {
    return String(type).toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  compact(value: number): string {
    if (value >= 100000) {
      const lakhs = value / 100000;
      const text = Number.isInteger(lakhs) ? String(lakhs) : lakhs.toFixed(1).replace(/\.0$/, '');
      return `₹${text}L`;
    }
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  }

  relative(value: string): string {
    const diff = Date.now() - new Date(value).getTime();
    const minutes = Math.max(0, Math.floor(diff / 60000));
    if (minutes < 60) return minutes <= 1 ? 'Just now' : `${minutes} minutes ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return '1 day ago';
    if (days < 30) return `${days} days ago`;
    const months = Math.floor(days / 30);
    return months === 1 ? '1 month ago' : `${months} months ago`;
  }
}
