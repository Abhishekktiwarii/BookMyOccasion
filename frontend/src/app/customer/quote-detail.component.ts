import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Quote } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { QuoteCompareStore } from '../core/services/quote-compare.store';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-quote-detail',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    @if (error && !quote) { <section class="page-narrow"><p class="error">{{ error }}</p></section> }
    @if (quote) {
      <section class="page-narrow">
        <p class="eyebrow">Quote</p>
        <h1>{{ quote.venueName }}</h1>
        <ol class="lifecycle">
          <li [class.is-done]="true">Quote Sent</li>
          <li [class.is-done]="true" [class.is-current]="stage === 'UNDER_REVIEW'">Under Review</li>
          <li [class.is-done]="stage === 'SELECTED' || stage === 'BOOKED'" [class.is-current]="stage === 'SELECTED'">Selected</li>
          <li [class.is-done]="stage === 'BOOKED'" [class.is-current]="stage === 'BOOKED'">Booked</li>
        </ol>
        @if (error) { <p class="error">{{ error }}</p> }
        <article class="card">
          <p class="rating">⭐ {{ quote.venueRating ?? '—' }} · {{ quote.venueCity }}{{ quote.venueArea ? ', ' + quote.venueArea : '' }}</p>
          <p class="price">{{ quote.totalAmount | inr }}</p>
          <p class="enquiry-status">{{ statusLabel }}</p>
          <dl class="success-meta">
            <div><dt>Catering</dt><dd>{{ quote.cateringIncluded ? 'Included' : 'Not included' }}</dd></div>
            <div><dt>Decoration</dt><dd>{{ quote.decorationIncluded ? 'Included' : 'Not included' }}</dd></div>
            <div><dt>Parking</dt><dd>{{ quote.parkingIncluded ? 'Included' : 'Not included' }}</dd></div>
            <div><dt>Valid until</dt><dd>{{ formatDate(quote.validUntil) }}</dd></div>
          </dl>
          @if (quote.notes) { <p>{{ quote.notes }}</p> }
        </article>
        <article class="card">
          <h3>Your event requirement</h3>
          <dl class="success-meta">
            <div><dt>Event type</dt><dd>{{ quote.eventType }}</dd></div>
            <div><dt>Date</dt><dd>{{ formatDate(quote.eventDate) }}</dd></div>
            <div><dt>Guests</dt><dd>{{ quote.guestCount }}</dd></div>
            <div><dt>Budget</dt><dd>{{ quote.minBudget | inr }} – {{ quote.maxBudget | inr }}</dd></div>
          </dl>
          @if (quote.facilities?.length) {
            <p><strong>Requirements:</strong> {{ quote.facilities?.join(', ') }}</p>
          }
          @if (quote.requirements) { <p>{{ quote.requirements }}</p> }
        </article>
        <div class="toolbar">
          <button class="btn btn-primary btn-lg" type="button" (click)="book()" [disabled]="!canBook || saving">Book Now</button>
          <button class="btn btn-ghost" type="button" (click)="toggleCompare()">{{ compared ? 'Remove from compare' : 'Compare' }}</button>
          <a class="btn btn-ghost" routerLink="/customer/quotes">Back to Quotes</a>
        </div>
      </section>
    }
  `
})
export class QuoteDetailComponent implements OnInit {
  quote?: Quote;
  error = '';
  saving = false;
  compared = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private marketplace: MarketplaceService,
    private compare: QuoteCompareStore
  ) {}

  get stage(): string {
    return this.quote?.lifecycleStage || this.quote?.status || 'UNDER_REVIEW';
  }

  get statusLabel(): string {
    if (!this.quote) return '';
    if (this.quote.expired || this.quote.status === 'EXPIRED') return 'Expired';
    if (this.quote.status === 'SELECTED') return 'Selected';
    if (this.quote.status === 'BOOKED') return 'Booked';
    if (this.quote.status === 'REJECTED') return 'Unavailable';
    return 'Quote sent';
  }

  get canBook(): boolean {
    return !!this.quote?.bookable && this.quote.status !== 'BOOKED';
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.compared = this.compare.has(id);
    this.marketplace.quote(id).subscribe({
      next: res => this.quote = res.data,
      error: err => this.error = err.message
    });
  }

  toggleCompare(): void {
    if (!this.quote) return;
    const result = this.compare.toggle(this.quote.id);
    this.compared = result.ids.includes(this.quote.id);
    this.error = result.error || '';
  }

  book(): void {
    if (!this.quote || !this.canBook) return;
    this.saving = true;
    this.marketplace.selectQuote(this.quote.id).subscribe({
      next: () => this.router.navigate(['/customer/booking-summary', this.quote!.id]),
      error: err => {
        this.error = err.message;
        this.saving = false;
      }
    });
  }

  formatDate(value?: string): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
