import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Quote } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-quotes',
  standalone: true,
  imports: [InrPipe],
  template: `
    <section class="section">
      <h1>Compare quotes</h1>
      <p class="lead">Accepting a quote creates a booking and calculates BookMyOccasion’s 7% commission.</p>
      @if (error) { <p class="error">{{ error }}</p> }
      <div class="compare-grid">
        @for (quote of quotes; track quote.id) {
          <article class="card quote-card">
            @if (quote.venueImageUrl) {
              <img [src]="quote.venueImageUrl" [alt]="quote.venueName" />
            }
            <h3>{{ quote.venueName }}</h3>
            <p class="price">{{ quote.totalAmount | inr }}</p>
            <ul class="plain">
              <li>{{ quote.cateringIncluded ? 'Catering included' : 'Catering extra' }}</li>
              <li>{{ quote.decorationIncluded ? 'Decoration included' : 'Decoration extra' }}</li>
              <li>{{ quote.parkingIncluded ? 'Parking included' : 'Parking extra' }}</li>
            </ul>
            <p class="muted">{{ quote.notes }}</p>
            <p class="muted">Status: {{ quote.status }} · Valid until {{ quote.validUntil }}</p>
            @if (quote.status === 'SENT') {
              <button class="btn btn-primary" type="button" (click)="accept(quote.id)">Accept Quote</button>
            }
          </article>
        }
      </div>
      @if (!quotes.length) { <p class="muted">No quotes yet. Request quotes from your shortlist first.</p> }
    </section>
  `
})
export class QuotesComponent implements OnInit {
  quotes: Quote[] = [];
  error = '';

  constructor(private marketplace: MarketplaceService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    const user = this.auth.user();
    if (!user) return;
    this.marketplace.quotesForCustomer(user.id).subscribe(res => this.quotes = res.data || []);
  }

  accept(quoteId: number): void {
    this.error = '';
    this.marketplace.acceptQuote(quoteId).subscribe({
      next: res => this.router.navigate(['/booking', res.data.id]),
      error: err => this.error = err.message
    });
  }
}
