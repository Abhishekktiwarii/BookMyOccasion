import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Quote } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-quote-detail',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="admin-page">
      <a routerLink="/admin/quotes">← Quotes</a>
      @if (error) { <p class="error">{{ error }}</p> }
      @if (quote) {
        <p class="eyebrow">Quote #{{ quote.id }}</p>
        <h1>{{ quote.venueName }}</h1>
        <p class="muted">View only — quote terms are not editable here.</p>
        <dl class="success-meta">
          <div><dt>Venue</dt><dd>{{ quote.venueName }} · {{ quote.venueCity }}</dd></div>
          <div><dt>Customer</dt><dd>{{ quote.customerName }}</dd></div>
          <div><dt>Event</dt><dd>{{ quote.eventType }} · {{ quote.eventDate }}</dd></div>
          <div><dt>Price</dt><dd>{{ quote.totalAmount | inr }}</dd></div>
          <div><dt>Status</dt><dd>{{ quote.status }}</dd></div>
          <div><dt>Valid until</dt><dd>{{ quote.validUntil || '—' }}</dd></div>
        </dl>
        <article class="card">
          <h2>Event requirement</h2>
          <p>{{ quote.city }} · {{ quote.guestCount }} guests · {{ quote.minBudget | inr }} – {{ quote.maxBudget | inr }}</p>
          <p>{{ quote.requirements || 'No additional notes.' }}</p>
        </article>
        <article class="card">
          <h2>Included services</h2>
          <p>Catering: {{ quote.cateringIncluded ? 'Yes' : 'No' }}</p>
          <p>Decoration: {{ quote.decorationIncluded ? 'Yes' : 'No' }}</p>
          <p>Parking: {{ quote.parkingIncluded ? 'Yes' : 'No' }}</p>
          <p>{{ quote.notes || 'No notes.' }}</p>
        </article>
      }
    </section>
  `
})
export class AdminQuoteDetailComponent implements OnInit {
  quote?: Quote;
  error = '';

  constructor(private route: ActivatedRoute, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.marketplace.adminQuote(id).subscribe({
      next: res => this.quote = res.data,
      error: err => this.error = err.message
    });
  }
}
