import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Quote } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { QuoteCompareStore } from '../core/services/quote-compare.store';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-quote-compare',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="section">
      <p class="eyebrow">Compare</p>
      <h1>Choose the best quote</h1>
      <p class="lead">Up to 3 venue packages, side by side.</p>
      @if (error) { <p class="error">{{ error }}</p> }
      @if (!quotes.length) {
        <p class="muted">Select Compare on quote cards to add them here.</p>
        <a class="btn btn-primary" routerLink="/customer/quotes">Back to Quotes</a>
      } @else {
        <div class="compare-table-wrap">
          <table class="compare-table">
            <thead>
              <tr>
                <th></th>
                @for (quote of quotes; track quote.id) {
                  <th>
                    {{ quote.venueName }}
                    @if (bestValue === quote.id) { <span class="badge-inline">BEST VALUE</span> }
                    @if (topRated === quote.id) { <span class="badge-inline badge-inline--ink">TOP RATED</span> }
                    @if (bestMatch === quote.id) { <span class="badge-inline badge-inline--ok">BEST MATCH</span> }
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Venue</th>
                @for (quote of quotes; track quote.id) { <td>{{ quote.venueName }}</td> }
              </tr>
              <tr>
                <th>Rating</th>
                @for (quote of quotes; track quote.id) { <td>⭐ {{ quote.venueRating ?? '—' }}</td> }
              </tr>
              <tr>
                <th>Price</th>
                @for (quote of quotes; track quote.id) { <td class="price" [class.is-best]="bestValue === quote.id">{{ compact(quote.totalAmount) }}</td> }
              </tr>
              <tr>
                <th>Catering</th>
                @for (quote of quotes; track quote.id) { <td>{{ quote.cateringIncluded ? 'Yes' : 'No' }}</td> }
              </tr>
              <tr>
                <th>Decoration</th>
                @for (quote of quotes; track quote.id) { <td>{{ quote.decorationIncluded ? 'Yes' : 'No' }}</td> }
              </tr>
              <tr>
                <th>Parking</th>
                @for (quote of quotes; track quote.id) { <td>{{ quote.parkingIncluded ? 'Yes' : 'No' }}</td> }
              </tr>
              <tr>
                <th>Quote validity</th>
                @for (quote of quotes; track quote.id) { <td>{{ formatDate(quote.validUntil) }}</td> }
              </tr>
              <tr>
                <th></th>
                @for (quote of quotes; track quote.id) {
                  <td>
                    <button class="btn btn-primary" type="button" (click)="select(quote)" [disabled]="!quote.bookable || saving === quote.id">
                      Select This Quote
                    </button>
                    <p class="muted tiny">{{ quote.totalAmount | inr }}</p>
                  </td>
                }
              </tr>
            </tbody>
          </table>
        </div>
        <a class="btn btn-ghost" routerLink="/customer/quotes">Back to Quotes</a>
      }
    </section>
  `
})
export class QuoteCompareComponent implements OnInit {
  quotes: Quote[] = [];
  error = '';
  saving: number | null = null;
  bestValue?: number;
  topRated?: number;
  bestMatch?: number;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService,
    private marketplace: MarketplaceService,
    private compare: QuoteCompareStore
  ) {}

  ngOnInit(): void {
    const fromQuery = (this.route.snapshot.queryParamMap.get('ids') || '')
      .split(',')
      .map(item => Number(item))
      .filter(id => Number.isFinite(id) && id > 0);
    if (fromQuery.length) {
      const result = this.compare.set(fromQuery);
      if (result.error) this.error = result.error;
    }
    const ids = this.compare.ids();
    const user = this.auth.user();
    if (!user || !ids.length) return;
    this.marketplace.quotesForCustomer(user.id).subscribe(res => {
      const map = new Map((res.data || []).map(item => [item.id, item]));
      this.quotes = ids.map(id => map.get(id)).filter((item): item is Quote => !!item);
      this.markWinners();
      if (this.quotes.length < ids.length) {
        this.error = this.error || 'Some selected quotes could not be loaded.';
      }
    });
  }

  select(quote: Quote): void {
    this.saving = quote.id;
    this.error = '';
    this.marketplace.selectQuote(quote.id).subscribe({
      next: () => this.router.navigate(['/customer/booking-summary', quote.id]),
      error: err => {
        this.error = err.message;
        this.saving = null;
      }
    });
  }

  formatDate(value?: string): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  compact(value: number): string {
    const lakhs = value / 100000;
    return `₹${lakhs.toFixed(1).replace(/\.0$/, '')}L`;
  }

  private markWinners(): void {
    const live = this.quotes.filter(item => item.status !== 'REJECTED' && item.status !== 'EXPIRED' && !item.expired);
    if (live.length < 2) return;
    const min = Math.min(...live.map(item => item.totalAmount));
    this.bestValue = live.find(item => item.totalAmount === min)?.id;
    const maxRating = Math.max(...live.map(item => item.venueRating ?? 0));
    if (maxRating > 0) {
      this.topRated = live.find(item => (item.venueRating ?? 0) === maxRating)?.id;
    }
    const scored = live.map(item => ({
      id: item.id,
      score: [item.cateringIncluded, item.decorationIncluded, item.parkingIncluded].filter(Boolean).length
    }));
    const best = Math.max(...scored.map(item => item.score));
    this.bestMatch = scored.find(item => item.score === best)?.id;
  }
}
