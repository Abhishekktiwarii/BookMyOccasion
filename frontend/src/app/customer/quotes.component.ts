import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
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

interface VenueCard {
  key: string;
  venueId: number;
  venueName: string;
  venueCity: string;
  venueArea?: string;
  venueRating?: number;
  venueReviewCount?: number;
  venueImageUrl?: string;
  preferred: boolean;
  quotes: Quote[];
  group: QuoteGroup;
}

const SAVED_KEY = 'manch.savedQuotes';

@Component({
  selector: 'app-quotes',
  standalone: true,
  imports: [RouterLink, InrPipe, FormsModule],
  template: `
    <section class="quotes-page">
      <header class="quotes-hero">
        <div>
          <p class="quotes-eyebrow">My Event</p>
          <h1>Quotes received</h1>
          @if (loading) {
            <p>Loading venue packages for your event.</p>
          } @else if (!allQuotes.length) {
            <p>Compare venue packages and choose the quote that wins your date.</p>
            <p class="quotes-empty-copy">No quotes yet. Request a quote from a venue to get started.</p>
            <a class="btn btn-primary" routerLink="/customer/enquiries">My Enquiries</a>
          } @else {
            <p>Compare venue packages and choose the quote that wins your date.</p>
          }
        </div>
        <div class="quotes-hero__art" aria-hidden="true">
          <svg viewBox="0 0 228 176" role="presentation">
            <ellipse cx="168" cy="156" rx="42" ry="10" fill="#ead9b8" opacity=".45"/>
            <rect x="78" y="22" width="96" height="118" rx="12" fill="#fff" stroke="#e4d6c0"/>
            <rect x="78" y="22" width="96" height="22" fill="#c4a574"/>
            <path d="M98 64h56M98 82h56M98 100h40" stroke="#ead9b8" stroke-width="4" stroke-linecap="round"/>
            <circle cx="90" cy="64" r="4" fill="#c4a574"/>
            <circle cx="90" cy="82" r="4" fill="#c4a574"/>
            <path d="M168 86l22-38 6 3-22 38-8 2z" fill="#c4a574"/>
            <path d="M24 122c10-24 32-18 38-2 10-18 28-12 30 8-20-6-34 10-38 24-14-6-28-8-30-30z" fill="#d8c4a2" opacity=".75"/>
            <path d="M198 40c12 8 10 26-4 32 16 2 20 18 6 26-16-10-34-4-40 10 6-24 20-40 38-68z" fill="#c4a574" opacity=".32"/>
          </svg>
        </div>
      </header>

      <ul class="quotes-benefits">
        <li>
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 5-3.2 8.2-7 9.5C8.2 20.2 5 17 5 12V6l7-3z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9 12l2.2 2.2L16 9.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          </span>
          <strong>Verified Venues</strong>
          <p>All venues are quality checked and verified</p>
        </li>
        <li>
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M4 16l8-10 8 10H4z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 16v5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          </span>
          <strong>Best Value</strong>
          <p>Compare packages and get the best value</p>
        </li>
        <li>
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          </span>
          <strong>Secure Process</strong>
          <p>Your data and bookings are always protected</p>
        </li>
        <li>
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 1 1 16 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3" y="13" width="5" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="16" y="13" width="5" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          </span>
          <strong>Expert Support</strong>
          <p>Our event experts are here to help you anytime</p>
        </li>
      </ul>

      @if (loading) {
        <div class="quotes-board" aria-busy="true" aria-label="Loading quotes">
          <div class="qcard qcard--skel"></div>
          <div class="qcard qcard--skel"></div>
        </div>
      } @else if (error && !allQuotes.length) {
        <div class="quotes-empty" role="alert">
          <h2>Unable to load quotes</h2>
          <p>Please try again.</p>
          <button class="btn btn-primary" type="button" (click)="load()">Retry</button>
        </div>
      } @else if (!allQuotes.length) {
        <div class="quotes-empty">
          <h2>No quotes yet</h2>
          <p>Request quotes from venues and compare their packages here.</p>
          <a class="btn btn-primary" routerLink="/customer/enquiries">Go to My Enquiries</a>
        </div>
      } @else {
        <div class="quotes-board">
          <form class="quotes-toolbar" (submit)="$event.preventDefault()" aria-label="Filter quotes">
            <label class="quotes-search">
              <span class="sr-only">Search venues by name or location</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 16l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
              <input type="search" name="search" [(ngModel)]="search" placeholder="Search venues by name or location" />
            </label>
            <label>
              <span>Sort by</span>
              <select name="sort" [(ngModel)]="sort">
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </label>
            <label>
              <span>Price Range</span>
              <select name="price" [(ngModel)]="priceRange">
                <option value="">All Budgets</option>
                <option value="under5">Under ₹5L</option>
                <option value="5to10">₹5L – ₹10L</option>
                <option value="over10">₹10L+</option>
              </select>
            </label>
            <label>
              <span>Package Type</span>
              <select name="pack" [(ngModel)]="packageType">
                <option value="">All Packages</option>
                <option value="catering">Catering included</option>
                <option value="parking">Parking included</option>
                <option value="decoration">Decoration included</option>
              </select>
            </label>
            <button class="quotes-save-cmp" type="button" (click)="saveComparison()">
              ♡ Save Comparison
            </button>
          </form>
          @if (notice) { <p class="notice">{{ notice }}</p> }
          @if (error) { <p class="error">{{ error }}</p> }

          @if (!venueCards.length) {
            <div class="quotes-empty quotes-empty--filter">
              <h2>No matching quotes</h2>
              <p>Try a different search or clear the filters.</p>
            </div>
          } @else {
            @for (card of venueCards; track card.key) {
              <article class="qcard">
                <a class="qcard__media" [routerLink]="['/venues', card.venueId]">
                  <img [src]="imageFor(card)" [alt]="card.venueName" (error)="markBroken(card.venueId)" />
                </a>
                <div class="qcard__venue">
                  <div class="qcard__name">
                    <h2>{{ card.venueName }}</h2>
                    @if (card.preferred) { <span class="qcard-preferred">Preferred</span> }
                  </div>
                  <p class="qcard-loc">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="9" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                    {{ card.venueCity }}{{ card.venueArea ? ', ' + card.venueArea : '' }}
                  </p>
                  <p class="qcard-rating">★ {{ rating(card) }} <span>({{ card.venueReviewCount ?? 0 }} reviews)</span></p>
                  @if (amenities(card).visible.length) {
                    <div class="qcard-amenities">
                      @for (item of amenities(card).visible; track item) { <span>{{ item }}</span> }
                      @if (amenities(card).more) { <span>+{{ amenities(card).more }} more</span> }
                    </div>
                  }
                  <p class="qcard-event">{{ labelFor(card.group.eventType) }} · {{ formatDate(card.group.eventDate) }}</p>
                </div>
                <div class="qcard__packages">
                  @for (quote of card.quotes; track quote.id) {
                    <div class="qpack">
                      @if (badge(card.group, quote, 'BEST_MATCH')) {
                        <p class="qpack-popular">Most Popular</p>
                      }
                      <h3>{{ packageTitle(quote, card.quotes) }}</h3>
                      <p class="qpack-price">{{ quote.totalAmount | inr }}</p>
                      @if (quote.guestCount) { <p>{{ quote.guestCount }} Guests</p> }
                      <a [routerLink]="['/customer/quotes', quote.id]">View details <span aria-hidden="true">→</span></a>
                    </div>
                  }
                </div>
                <div class="qcard__actions">
                  <p>Actions</p>
                  <button class="btn btn-primary" type="button" (click)="toggleCompare(compareTarget(card))">
                    {{ isCompared(card) ? 'Remove' : 'Compare' }}
                  </button>
                  <a class="btn btn-ghost qcard-contact" [routerLink]="['/venues', card.venueId]">Contact Venue</a>
                  <button class="qcard-save" type="button" (click)="toggleSave(card.quotes[0].id)">
                    {{ saved(card.quotes[0].id) ? '♥ Saved' : '♡ Save Quote' }}
                  </button>
                  <button class="btn btn-ghost" type="button" (click)="book(compareTarget(card))" [disabled]="!canBook(compareTarget(card)) || saving === compareTarget(card).id">
                    {{ canBook(compareTarget(card)) ? (saving === compareTarget(card).id ? 'Booking…' : 'Book Now') : statusLabel(compareTarget(card)) }}
                  </button>
                </div>
              </article>
            }
          }
        </div>
      }
    </section>
  `
})
export class QuotesComponent implements OnInit {
  groups: QuoteGroup[] = [];
  compareCount = 0;
  error = '';
  notice = '';
  saving: number | null = null;
  loading = true;
  search = '';
  sort: 'recommended' | 'price-asc' | 'price-desc' | 'rating' = 'recommended';
  priceRange = '';
  packageType = '';
  broken = new Set<number>();
  savedIds = new Set<number>();

  constructor(
    private marketplace: MarketplaceService,
    private auth: AuthService,
    private compare: QuoteCompareStore,
    private router: Router
  ) {}

  get allQuotes(): Quote[] {
    return this.groups.flatMap(group => group.quotes);
  }

  get venueCards(): VenueCard[] {
    const query = this.search.trim().toLowerCase();
    const cards: VenueCard[] = [];
    for (const group of this.groups) {
      const byVenue = new Map<number, Quote[]>();
      for (const quote of group.quotes) {
        if (!this.matchesFilters(quote)) continue;
        const list = byVenue.get(quote.venueId) || [];
        list.push(quote);
        byVenue.set(quote.venueId, list);
      }
      for (const [venueId, quotes] of byVenue) {
        const first = quotes[0];
        const name = (first.venueName || '').toLowerCase();
        const location = `${first.venueCity || ''} ${first.venueArea || ''} ${group.city || ''}`.toLowerCase();
        if (query && !name.includes(query) && !location.includes(query)) continue;
        cards.push({
          key: `${group.requirementId}-${venueId}`,
          venueId,
          venueName: first.venueName,
          venueCity: first.venueCity,
          venueArea: first.venueArea,
          venueRating: first.venueRating,
          venueReviewCount: first.venueReviewCount,
          venueImageUrl: first.venueImageUrl,
          preferred: quotes.some(item => item.selected),
          quotes: [...quotes].sort((a, b) => a.totalAmount - b.totalAmount),
          group
        });
      }
    }
    return cards.sort((a, b) => this.sortCards(a, b));
  }

  ngOnInit(): void {
    this.savedIds = new Set(this.readSaved());
    this.compareCount = this.compare.count();
    this.load();
  }

  load(): void {
    const user = this.auth.user();
    if (!user) {
      this.loading = false;
      return;
    }
    this.loading = true;
    this.error = '';
    this.marketplace.quotesForCustomer(user.id).subscribe({
      next: res => {
        this.groups = this.group(res.data || []);
        this.loading = false;
      },
      error: err => {
        this.error = err.message || 'Unable to load quotes.';
        this.loading = false;
      }
    });
  }

  compared(id: number): boolean {
    return this.compare.has(id);
  }

  isCompared(card: VenueCard): boolean {
    return card.quotes.some(item => this.compare.has(item.id));
  }

  compareTarget(card: VenueCard): Quote {
    return card.quotes.find(item => this.compare.has(item.id))
      || card.quotes.find(item => this.badge(card.group, item, 'BEST_MATCH'))
      || card.quotes[0];
  }

  saved(id: number): boolean {
    return this.savedIds.has(id);
  }

  toggleCompare(quote: Quote): void {
    this.error = '';
    this.notice = '';
    const result = this.compare.toggle(quote.id);
    this.compareCount = result.ids.length;
    if (result.error) {
      this.error = result.error;
    }
  }

  toggleSave(id: number): void {
    const next = new Set(this.savedIds);
    if (next.has(id)) {
      next.delete(id);
      this.notice = 'Removed from saved quotes.';
    } else {
      next.add(id);
      this.notice = 'Quote saved on this device.';
    }
    this.savedIds = next;
    localStorage.setItem(SAVED_KEY, JSON.stringify([...next]));
  }

  saveComparison(): void {
    this.error = '';
    if (!this.compareCount) {
      this.notice = 'Select Compare on a quote first.';
      return;
    }
    void this.router.navigate(['/customer/quotes/compare']);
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

  packageTitle(quote: Quote, siblings: Quote[]): string {
    const parts = [
      quote.cateringIncluded ? 'Catering' : '',
      quote.decorationIncluded ? 'Decor' : '',
      quote.parkingIncluded ? 'Parking' : ''
    ].filter(Boolean);
    if (siblings.length === 1) {
      return parts.length ? `${parts.join(' + ')} package` : 'Quoted Package';
    }
    return parts.length ? `${parts.join(' + ')}` : 'Quoted Package';
  }

  amenities(card: VenueCard): { visible: string[]; more: number } {
    const set = new Set<string>(card.quotes.flatMap(quote => quote.facilities || []));
    for (const quote of card.quotes) {
      if (quote.cateringIncluded) set.add('Catering');
      if (quote.parkingIncluded) set.add('Parking');
      if (quote.decorationIncluded) set.add('Decoration');
    }
    const all = [...set];
    return { visible: all.slice(0, 4), more: Math.max(0, all.length - 4) };
  }

  rating(card: VenueCard): string {
    return Number(card.venueRating || 0).toFixed(1);
  }

  imageFor(card: VenueCard): string {
    if (this.broken.has(card.venueId) || !card.venueImageUrl) {
      const letter = encodeURIComponent((card.venueName || 'V').charAt(0).toUpperCase());
      return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="280" height="200"><rect fill="%23f3e7d2" width="100%" height="100%"/><text x="50%" y="54%" text-anchor="middle" font-size="64" fill="%238a6a32" font-family="Georgia">${letter}</text></svg>`;
    }
    return card.venueImageUrl;
  }

  markBroken(id: number): void {
    this.broken = new Set([...this.broken, id]);
  }

  labelFor(type: string): string {
    return type.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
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

  private matchesFilters(quote: Quote): boolean {
    if (this.packageType === 'catering' && !quote.cateringIncluded) return false;
    if (this.packageType === 'parking' && !quote.parkingIncluded) return false;
    if (this.packageType === 'decoration' && !quote.decorationIncluded) return false;
    if (this.priceRange === 'under5' && quote.totalAmount >= 500000) return false;
    if (this.priceRange === '5to10' && (quote.totalAmount < 500000 || quote.totalAmount > 1000000)) return false;
    if (this.priceRange === 'over10' && quote.totalAmount < 1000000) return false;
    return true;
  }

  private sortCards(a: VenueCard, b: VenueCard): number {
    const aMin = Math.min(...a.quotes.map(item => item.totalAmount));
    const bMin = Math.min(...b.quotes.map(item => item.totalAmount));
    if (this.sort === 'price-asc') return aMin - bMin;
    if (this.sort === 'price-desc') return bMin - aMin;
    if (this.sort === 'rating') return (b.venueRating || 0) - (a.venueRating || 0);
    const aScore = Math.max(...a.quotes.map(item => this.matchScore(item))) + (a.venueRating || 0);
    const bScore = Math.max(...b.quotes.map(item => this.matchScore(item))) + (b.venueRating || 0);
    return bScore - aScore;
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

  private readSaved(): number[] {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      return raw ? JSON.parse(raw) as number[] : [];
    } catch {
      return [];
    }
  }
}
