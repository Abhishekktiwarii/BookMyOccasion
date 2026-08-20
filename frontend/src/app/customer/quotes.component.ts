import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Quote } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { QuoteCompareStore } from '../core/services/quote-compare.store';
import { InrPipe } from '../shared/pipes/inr.pipe';

interface QuoteGroup {
  requirementId: number;
  eventType: string;
  city: string;
  eventDate?: string;
  guestCount?: number;
  minBudget?: number;
  maxBudget?: number;
  quotes: Quote[];
}

@Component({
  selector: 'app-quotes',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="section">
      <p class="eyebrow">My Event</p>
      <h1>Quotes received</h1>
      <p class="lead">Compare venue packages and choose the quote that wins your date.</p>
      @if (compareCount) {
        <div class="toolbar">
          <a class="btn btn-primary" routerLink="/customer/quotes/compare">Compare selected ({{ compareCount }})</a>
          <button class="btn btn-ghost" type="button" (click)="clearCompare()">Clear comparison</button>
        </div>
      }
      @if (error) { <p class="error">{{ error }}</p> }

      @for (group of groups; track group.requirementId) {
        <article class="quote-group">
          <header class="quote-group__head">
            <div>
              <p class="eyebrow">{{ group.eventType }}</p>
              <h2>{{ group.city }}</h2>
              <p>{{ formatDate(group.eventDate) }} · {{ group.guestCount }} Guests</p>
              <p class="muted">Budget: {{ compact(group.minBudget) }}–{{ compact(group.maxBudget) }}</p>
            </div>
            <p class="enquiry-status">{{ group.quotes.length }} Quote{{ group.quotes.length === 1 ? '' : 's' }} Received</p>
          </header>
          <div class="grid-2">
            @for (quote of group.quotes; track quote.id) {
              <article class="card quote-offer" [class.quote-offer--selected]="quote.selected">
                <div class="quote-offer__badges">
                  @if (badge(group, quote, 'BEST_VALUE')) { <span class="badge-inline">BEST VALUE</span> }
                  @if (badge(group, quote, 'TOP_RATED')) { <span class="badge-inline badge-inline--ink">TOP RATED</span> }
                  @if (badge(group, quote, 'BEST_MATCH')) { <span class="badge-inline badge-inline--ok">BEST MATCH</span> }
                </div>
                <h3>{{ quote.venueName }}</h3>
                <p class="price">{{ quote.totalAmount | inr }}</p>
                <p class="rating">⭐ {{ quote.venueRating ?? '—' }}</p>
                <ul class="plain">
                  <li>{{ quote.cateringIncluded ? '✓ Catering Included' : '✕ Catering Not Included' }}</li>
                  <li>{{ quote.parkingIncluded ? '✓ Parking Included' : '✕ Parking Not Included' }}</li>
                  <li>{{ quote.decorationIncluded ? '✓ Decoration Included' : '✕ Decoration Not Included' }}</li>
                </ul>
                <p class="muted">{{ statusLabel(quote) }}</p>
                <div class="toolbar">
                  <a class="btn btn-ghost" [routerLink]="['/customer/quotes', quote.id]">View Quote</a>
                  <button class="btn btn-ghost" type="button" (click)="toggleCompare(quote)">
                    {{ compared(quote.id) ? 'Remove' : 'Compare' }}
                  </button>
                  <button class="btn btn-primary" type="button" (click)="book(quote)" [disabled]="!canBook(quote) || saving === quote.id">
                    Book Now
                  </button>
                </div>
              </article>
            }
          </div>
        </article>
      }

      @if (!groups.length) {
        <p class="muted">No quotes yet. Request a quote from a venue to get started.</p>
        <a class="btn btn-primary" routerLink="/customer/enquiries">My Enquiries</a>
      }
    </section>
  `
})
export class QuotesComponent implements OnInit {
  groups: QuoteGroup[] = [];
  compareCount = 0;
  error = '';
  saving: number | null = null;

  constructor(
    private marketplace: MarketplaceService,
    private auth: AuthService,
    private compare: QuoteCompareStore,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.compareCount = this.compare.count();
    const user = this.auth.user();
    if (!user) return;
    this.marketplace.quotesForCustomer(user.id).subscribe(res => {
      this.groups = this.group(res.data || []);
    });
  }

  compared(id: number): boolean {
    return this.compare.has(id);
  }

  toggleCompare(quote: Quote): void {
    this.error = '';
    const result = this.compare.toggle(quote.id);
    this.compareCount = result.ids.length;
    if (result.error) {
      this.error = result.error;
    }
  }

  clearCompare(): void {
    this.compare.clear();
    this.compareCount = 0;
  }

  canBook(quote: Quote): boolean {
    return !!quote.bookable && quote.status !== 'BOOKED' && quote.status !== 'EXPIRED' && quote.status !== 'REJECTED';
  }

  book(quote: Quote): void {
    if (!this.canBook(quote)) return;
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

  badge(group: QuoteGroup, quote: Quote, kind: 'BEST_VALUE' | 'TOP_RATED' | 'BEST_MATCH'): boolean {
    const live = group.quotes.filter(item => item.status !== 'REJECTED' && item.status !== 'EXPIRED' && !item.expired);
    if (live.length < 2) return false;
    if (kind === 'BEST_VALUE') {
      const min = Math.min(...live.map(item => item.totalAmount));
      return quote.totalAmount === min;
    }
    if (kind === 'TOP_RATED') {
      const max = Math.max(...live.map(item => item.venueRating ?? 0));
      return (quote.venueRating ?? 0) === max && max > 0;
    }
    const scored = live.map(item => ({ id: item.id, score: this.matchScore(item) }));
    const best = Math.max(...scored.map(item => item.score));
    return this.matchScore(quote) === best && best > 0;
  }

  statusLabel(quote: Quote): string {
    if (quote.expired || quote.status === 'EXPIRED') return 'Expired';
    if (quote.status === 'SELECTED') return 'Selected';
    if (quote.status === 'BOOKED') return 'Booked';
    if (quote.status === 'REJECTED') return 'Unavailable';
    return 'Quote sent · Under review';
  }

  formatDate(value?: string): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  compact(value?: number): string {
    if (value == null) return '—';
    if (value >= 100000) {
      const lakhs = value / 100000;
      const text = Number.isInteger(lakhs) ? String(lakhs) : lakhs.toFixed(1).replace(/\.0$/, '');
      return `₹${text}L`;
    }
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  }

  private matchScore(quote: Quote): number {
    const requested = quote.facilities || [];
    let score = 0;
    if (quote.cateringIncluded && requested.some(item => item.toLowerCase().includes('cater'))) score += 1;
    if (quote.parkingIncluded && requested.some(item => item.toLowerCase().includes('park'))) score += 1;
    if (quote.decorationIncluded && requested.some(item => item.toLowerCase().includes('decor'))) score += 1;
    score += [quote.cateringIncluded, quote.parkingIncluded, quote.decorationIncluded].filter(Boolean).length * 0.25;
    return score;
  }

  private group(quotes: Quote[]): QuoteGroup[] {
    const map = new Map<number, QuoteGroup>();
    for (const quote of quotes) {
      const current = map.get(quote.requirementId);
      if (current) {
        current.quotes.push(quote);
      } else {
        map.set(quote.requirementId, {
          requirementId: quote.requirementId,
          eventType: quote.eventType || 'Event',
          city: quote.city || quote.venueCity,
          eventDate: quote.eventDate,
          guestCount: quote.guestCount,
          minBudget: quote.minBudget,
          maxBudget: quote.maxBudget,
          quotes: [quote]
        });
      }
    }
    return [...map.values()];
  }
}
