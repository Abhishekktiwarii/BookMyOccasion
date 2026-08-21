import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Booking } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="bookings-page">
      <header class="bookings-hero">
        <div>
          <p class="bookings-eyebrow">Customer</p>
          <h1>My bookings</h1>
          <p class="bookings-lede">All your venue bookings in one place</p>
        </div>
        <div class="bookings-hero__art" aria-hidden="true">
          <svg viewBox="0 0 220 180" role="presentation">
            <ellipse cx="168" cy="142" rx="38" ry="10" fill="#ead9b8" opacity=".45"/>
            <rect x="58" y="38" width="112" height="108" rx="16" fill="#fff" stroke="#e4d6c0"/>
            <rect x="58" y="38" width="112" height="28" rx="16" fill="#c4a574"/>
            <rect x="58" y="52" width="112" height="14" fill="#c4a574"/>
            <circle cx="84" cy="52" r="5" fill="#f7f3ec"/>
            <circle cx="144" cy="52" r="5" fill="#f7f3ec"/>
            <g fill="#ead9b8">
              <rect x="78" y="82" width="14" height="14" rx="3"/>
              <rect x="100" y="82" width="14" height="14" rx="3"/>
              <rect x="122" y="82" width="14" height="14" rx="3"/>
              <rect x="78" y="104" width="14" height="14" rx="3"/>
              <rect x="100" y="104" width="14" height="14" rx="3"/>
              <rect x="122" y="104" width="14" height="14" rx="3"/>
            </g>
            <rect x="144" y="104" width="14" height="14" rx="3" fill="#c4a574"/>
            <path d="M28 118c8-22 28-18 34-4 8-16 26-12 28 6-18-4-32 10-36 24-12-6-24-8-26-26z" fill="#d8c4a2" opacity=".7"/>
            <path d="M186 86c10 8 8 24-4 30 16 2 18 18 6 26-14-10-32-6-38 8 4-22 18-38 36-64z" fill="#c4a574" opacity=".35"/>
          </svg>
        </div>
      </header>

      <div class="bookings-stats">
        <article class="bookings-stat bookings-stat--gold">
          <span class="bookings-stat__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 3v4M16 3v4M3 10h18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          </span>
          <p>Upcoming</p>
          <strong>{{ upcoming.length }}</strong>
          <small>{{ upcoming.length ? 'Confirmed and upcoming events' : 'No upcoming bookings' }}</small>
        </article>
        <article class="bookings-stat bookings-stat--ok">
          <span class="bookings-stat__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 12.5l2.6 2.5L16.5 9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>
          </span>
          <p>Completed</p>
          <strong>{{ completed.length }}</strong>
          <small>{{ completed.length ? 'Events marked complete' : 'No completed bookings' }}</small>
        </article>
        <article class="bookings-stat bookings-stat--soft">
          <span class="bookings-stat__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 9l6 6M15 9l-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          </span>
          <p>Cancelled</p>
          <strong>{{ cancelled.length }}</strong>
          <small>{{ cancelled.length ? 'Cancelled reservations' : 'No cancelled bookings' }}</small>
        </article>
      </div>

      @if (loading) {
        <div class="bookings-empty bookings-empty--loading" aria-live="polite">Loading your bookings…</div>
      } @else if (error) {
        <div class="bookings-empty" role="alert">
          <h2>Unable to load bookings</h2>
          <p>{{ error }}</p>
        </div>
      } @else if (!all.length) {
        <div class="bookings-empty">
          <div class="bookings-empty__art" aria-hidden="true">
            <svg viewBox="0 0 180 140" role="presentation">
              <rect x="38" y="28" width="86" height="82" rx="14" fill="#fff" stroke="#e4d6c0"/>
              <rect x="38" y="28" width="86" height="22" fill="#c4a574"/>
              <circle cx="56" cy="39" r="4" fill="#f7f3ec"/>
              <circle cx="106" cy="39" r="4" fill="#f7f3ec"/>
              <g fill="#ead9b8">
                <rect x="52" y="62" width="12" height="12" rx="2"/>
                <rect x="70" y="62" width="12" height="12" rx="2"/>
                <rect x="88" y="62" width="12" height="12" rx="2"/>
                <rect x="52" y="80" width="12" height="12" rx="2"/>
                <rect x="70" y="80" width="12" height="12" rx="2"/>
              </g>
              <circle cx="122" cy="96" r="26" fill="#fff8ee" stroke="#c4a574" stroke-width="4"/>
              <path d="M140 114l16 16" fill="none" stroke="#c4a574" stroke-width="5" stroke-linecap="round"/>
            </svg>
          </div>
          <h2>No bookings yet</h2>
          <p>You haven't made any bookings yet. Start by finding the perfect venue for your special event.</p>
          <div class="bookings-empty__actions">
            <a class="btn btn-primary bookings-cta" routerLink="/find-venue">Find My Venue <span aria-hidden="true">→</span></a>
            <a class="btn btn-ghost" routerLink="/venues">Explore Venues</a>
          </div>
        </div>
      } @else {
        <div class="bookings-list">
          @for (group of groups; track group.title) {
            @if (group.items.length) {
              <h2>{{ group.title }}</h2>
              @for (booking of group.items; track booking.id) {
                <article class="booking-card">
                  <div class="booking-card__mark" aria-hidden="true">{{ venueInitial(booking.venueName) }}</div>
                  <div class="booking-card__body">
                    <div class="booking-card__top">
                      <h3>{{ booking.venueName }}</h3>
                      <span class="booking-chip">{{ statusLabel(booking.status) }}</span>
                    </div>
                    <p class="muted">{{ booking.eventType || 'Event' }} · {{ formatDate(booking.bookingDate) }}@if (booking.guestCount) { · {{ booking.guestCount }} guests }</p>
                    <dl>
                      <div><dt>Booking ID</dt><dd>{{ booking.invoiceNumber || '#' + booking.id }}</dd></div>
                      <div><dt>Amount</dt><dd>{{ (booking.amountPaid ?? booking.bookingAmount) | inr }}</dd></div>
                      <div><dt>Payment</dt><dd>{{ booking.paymentTypeLabel || 'Recorded' }}</dd></div>
                    </dl>
                  </div>
                  <a class="btn btn-ghost" [routerLink]="['/customer/bookings', booking.id]">View Booking</a>
                </article>
              }
            }
          }
        </div>
      }

      <ul class="bookings-trust">
        <li>
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 5-3.2 8.2-7 9.5C8.2 20.2 5 17 5 12V6l7-3z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          </span>
          <strong>Trusted Venues</strong>
          <p>Verified & quality checked</p>
        </li>
        <li>
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 12h8M12 8v8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          </span>
          <strong>Best Prices</strong>
          <p>Competitive quotes</p>
        </li>
        <li>
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 8v5l3 2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          </span>
          <strong>24/7 Support</strong>
          <p>We're here to help</p>
        </li>
        <li>
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          </span>
          <strong>Secure Bookings</strong>
          <p>Your data is safe with us</p>
        </li>
      </ul>
    </section>
  `
})
export class BookingsComponent implements OnInit {
  upcoming: Booking[] = [];
  completed: Booking[] = [];
  cancelled: Booking[] = [];
  all: Booking[] = [];
  loading = true;
  error = '';

  constructor(private marketplace: MarketplaceService, private auth: AuthService) {}

  ngOnInit(): void {
    const user = this.auth.user();
    if (!user) {
      this.loading = false;
      return;
    }
    this.marketplace.customerBookings(user.id).subscribe({
      next: res => {
        this.all = res.data || [];
        this.cancelled = this.all.filter(item => item.status === 'CANCELLED');
        this.completed = this.all.filter(item => item.status === 'EVENT_COMPLETED' || item.status === 'SETTLED' || item.status === 'SETTLEMENT_PENDING');
        this.upcoming = this.all.filter(item => !this.cancelled.includes(item) && !this.completed.includes(item));
        this.loading = false;
      },
      error: () => {
        this.error = 'Something went wrong while loading your bookings.';
        this.loading = false;
      }
    });
  }

  get groups(): { title: string; items: Booking[] }[] {
    return [
      { title: 'Upcoming', items: this.upcoming },
      { title: 'Completed', items: this.completed },
      { title: 'Cancelled', items: this.cancelled }
    ];
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  venueInitial(name?: string): string {
    return (name || 'V').trim().charAt(0).toUpperCase();
  }

  statusLabel(status: string): string {
    return (status || '').replaceAll('_', ' ');
  }
}
