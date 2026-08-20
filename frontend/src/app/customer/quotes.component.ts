import { Component, OnInit } from '@angular/core';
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
      <p class="eyebrow">Customer</p>
      <h1>My Quotes</h1>
      <p class="lead">Quotes from venue partners for your event briefs.</p>
      <div class="grid-2">
        @for (quote of quotes; track quote.id) {
          <article class="card">
            <p class="eyebrow">{{ quote.eventType || 'Event' }}</p>
            <h3>{{ quote.venueName }}</h3>
            <p class="muted">{{ quote.venueCity }} · {{ quote.eventDate }}</p>
            <p class="price">{{ quote.totalAmount | inr }}</p>
            <ul class="plain">
              <li>Catering: {{ quote.cateringIncluded ? 'Included' : 'Not included' }}</li>
              <li>Decoration: {{ quote.decorationIncluded ? 'Included' : 'Not included' }}</li>
              <li>Parking: {{ quote.parkingIncluded ? 'Included' : 'Not included' }}</li>
            </ul>
            @if (quote.notes) { <p>{{ quote.notes }}</p> }
            <p class="enquiry-status">{{ quote.status }}</p>
          </article>
        }
      </div>
      @if (!quotes.length) {
        <p class="muted">No quotes yet. Request a quote from a venue to get started.</p>
      }
    </section>
  `
})
export class QuotesComponent implements OnInit {
  quotes: Quote[] = [];

  constructor(private marketplace: MarketplaceService, private auth: AuthService) {}

  ngOnInit(): void {
    const user = this.auth.user();
    if (!user) return;
    this.marketplace.quotesForCustomer(user.id).subscribe(res => this.quotes = res.data || []);
  }
}
