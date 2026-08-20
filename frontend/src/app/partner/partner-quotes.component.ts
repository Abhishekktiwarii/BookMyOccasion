import { Component, OnInit } from '@angular/core';
import { Quote } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-quotes',
  standalone: true,
  imports: [InrPipe],
  template: `
    <section class="section">
      <p class="eyebrow">Venue partner</p>
      <h1>Quotes sent</h1>
      <div class="grid-2">
        @for (quote of quotes; track quote.id) {
          <article class="card">
            <p class="eyebrow">{{ quote.eventType || 'Event' }}</p>
            <h3>{{ quote.customerName }}</h3>
            <p class="muted">{{ formatDate(quote.eventDate) }} · {{ quote.guestCount }} guests</p>
            <p class="price">{{ quote.totalAmount | inr }}</p>
            <p class="enquiry-status">{{ quote.status }}</p>
            <p class="muted">Sent {{ formatDate(quote.createdAt) }}</p>
          </article>
        }
      </div>
      @if (!quotes.length) { <p class="muted">No quotes sent yet.</p> }
    </section>
  `
})
export class PartnerQuotesComponent implements OnInit {
  quotes: Quote[] = [];

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.marketplace.myQuotes().subscribe(res => this.quotes = res.data || []);
  }

  formatDate(value?: string): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}
