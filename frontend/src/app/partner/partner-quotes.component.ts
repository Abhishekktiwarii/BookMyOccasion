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
      <h1>Quotes sent</h1>
      @for (quote of quotes; track quote.id) {
        <article class="card row-card">
          <div>
            <strong>{{ quote.customerName }} · {{ quote.venueName }}</strong>
            <p class="muted">{{ quote.totalAmount | inr }} · {{ quote.status }} · valid {{ quote.validUntil }}</p>
          </div>
        </article>
      }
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
}
