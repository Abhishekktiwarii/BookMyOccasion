import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookingSummary } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-booking-summary',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="page-narrow">
      @if (error) { <p class="error">{{ error }}</p> }
      @if (summary) {
        <p class="eyebrow">Ready to book</p>
        <h1>Booking summary</h1>
        <article class="card">
          <dl class="success-meta">
            <div><dt>Venue</dt><dd>{{ summary.venue.name }}</dd></div>
            <div><dt>Event</dt><dd>{{ summary.requirement.eventType }}</dd></div>
            <div><dt>Date</dt><dd>{{ formatDate(summary.requirement.eventDate) }}</dd></div>
            <div><dt>Guests</dt><dd>{{ summary.requirement.guestCount }}</dd></div>
            <div><dt>Venue package</dt><dd>{{ summary.bookingAmount | inr }}</dd></div>
            <div><dt>Quote validity</dt><dd>{{ formatDate(summary.quoteValidity) }}</dd></div>
          </dl>
          <h3>Included</h3>
          <ul class="plain">
            <li>{{ summary.includedServices.catering ? '✓ Catering' : '✕ Catering' }}</li>
            <li>{{ summary.includedServices.parking ? '✓ Parking' : '✕ Parking' }}</li>
            <li>{{ summary.includedServices.decoration ? '✓ Decoration' : '✕ Decoration' }}</li>
          </ul>
          <h3>Customer requirements</h3>
          @if (summary.requirement.facilities.length) {
            <p>{{ summary.requirement.facilities.join(', ') }}</p>
          }
          @if (summary.requirement.requirements) { <p>{{ summary.requirement.requirements }}</p> }
        </article>
        <article class="card booking-total">
          <p class="eyebrow">Total venue booking value</p>
          <p class="booking-total__amount">{{ summary.bookingAmount | inr }}</p>
        </article>
        <div class="toolbar">
          <button class="btn btn-primary btn-lg" type="button" (click)="bookNow()">Book Now</button>
          <a class="btn btn-ghost" routerLink="/customer/quotes">Back to Quotes</a>
        </div>
      }
    </section>
  `
})
export class BookingSummaryComponent implements OnInit {
  summary?: BookingSummary;
  error = '';
  private quoteId = 0;

  constructor(private route: ActivatedRoute, private router: Router, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.quoteId = Number(this.route.snapshot.paramMap.get('quoteId'));
    this.marketplace.bookingSummary(this.quoteId).subscribe({
      next: res => this.summary = res.data,
      error: err => this.error = err.message
    });
  }

  bookNow(): void {
    if (!this.summary) return;
    void this.router.navigate(['/customer/booking', this.quoteId]);
  }

  formatDate(value?: string): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
