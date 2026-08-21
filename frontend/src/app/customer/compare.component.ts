import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { VenueSummary } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { RequirementService } from '../core/services/requirement.service';
import { VenueService } from '../core/services/venue.service';
import { CompareStore } from '../core/services/compare.store';
import { InrPipe } from '../shared/pipes/inr.pipe';

type CompareRow = { label: string; kind: 'price' | 'capacity' | 'facility' | 'rating' | 'reviews'; keys?: string[] };

@Component({
  selector: 'app-compare',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="compare-page">
      <header class="compare-hero">
        <div>
          <p class="compare-eyebrow">Compare</p>
          <h1>Compare venues</h1>
          <p class="compare-sub">Up to 3 venues side by side.</p>
          <p class="compare-support">
            Select Compare on venue cards to add them here.
            <a routerLink="/venues">Find venues</a>
          </p>
        </div>
        <div class="compare-hero__art" aria-hidden="true">
          <svg viewBox="0 0 240 180" role="presentation">
            <ellipse cx="176" cy="150" rx="42" ry="10" fill="#ead9b8" opacity=".4"/>
            <path d="M28 122c10-24 32-18 38-2 10-18 28-12 30 8-20-6-34 10-38 24-14-6-28-8-30-30z" fill="#d8c4a2" opacity=".7"/>
            <rect x="108" y="28" width="86" height="78" rx="12" fill="#fff" stroke="#e4d6c0"/>
            <path d="M151 42v52M128 68h46" stroke="#c4a574" stroke-width="3" fill="none"/>
            <circle cx="133" cy="88" r="10" fill="none" stroke="#c4a574" stroke-width="2.4"/>
            <circle cx="169" cy="88" r="10" fill="none" stroke="#c4a574" stroke-width="2.4"/>
            <rect x="168" y="96" width="58" height="52" rx="10" fill="#fff" stroke="#e4d6c0"/>
            <rect x="168" y="96" width="58" height="16" fill="#c4a574"/>
            <g fill="#ead9b8">
              <rect x="178" y="120" width="10" height="10" rx="2"/>
              <rect x="192" y="120" width="10" height="10" rx="2"/>
              <rect x="206" y="120" width="10" height="10" rx="2"/>
            </g>
            <path d="M210 36c12 8 10 26-4 32 16 2 20 18 6 26-16-10-34-4-40 10 6-24 20-40 38-68z" fill="#c4a574" opacity=".32"/>
          </svg>
        </div>
      </header>

      @if (loading) {
        <div class="compare-empty compare-empty--loading">Loading comparison…</div>
      } @else if (!venues.length) {
        <div class="compare-empty">
          <div class="compare-empty__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 3l7 3v6c0 5-3.2 8.2-7 9.5C8.2 20.2 5 17 5 12V6l7-3z" fill="none" stroke="currentColor" stroke-width="1.5"/>
              <path d="M9 12l2.2 2.2L16 9.4" fill="none" stroke="currentColor" stroke-width="1.6"/>
            </svg>
          </div>
          <h2>No venues selected yet</h2>
          <p>Add up to 3 venues to compare features, prices and more.</p>
          <a class="btn btn-primary compare-cta" routerLink="/venues">Find Venues <span aria-hidden="true">→</span></a>
        </div>
      } @else {
        <div class="compare-sheet-wrap">
          <table class="compare-sheet" [class.compare-sheet--wide]="venues.length > 1">
            <thead>
              <tr>
                <th scope="col">Features</th>
                @for (venue of venues; track venue.id) {
                  <th scope="col">
                    <a class="compare-venue" [routerLink]="['/venues', venue.id]">
                      <img [src]="imageFor(venue)" [alt]="venue.name" (error)="markBroken(venue.id)" />
                      <strong>{{ venue.name }}</strong>
                    </a>
                    <p class="compare-meta">★ {{ rating(venue) }} ({{ venue.reviewCount }})</p>
                    <p class="compare-meta">{{ venue.city }}{{ venue.area ? ', ' + venue.area : '' }}</p>
                    <button class="compare-remove" type="button" (click)="remove(venue.id)">Remove</button>
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (row of rows; track row.label) {
                <tr>
                  <th scope="row">{{ row.label }}</th>
                  @for (venue of venues; track venue.id) {
                    <td>
                      @switch (row.kind) {
                        @case ('price') { {{ venue.minPrice | inr }} – {{ venue.maxPrice | inr }} }
                        @case ('capacity') { {{ venue.minCapacity }}–{{ venue.maxCapacity }} guests }
                        @case ('rating') { ★ {{ rating(venue) }} }
                        @case ('reviews') { {{ venue.reviewCount }} {{ venue.reviewCount === 1 ? 'review' : 'reviews' }} }
                        @default {
                          @if (hasFacility(venue, row.keys || [])) {
                            <span class="compare-yes"><span aria-hidden="true">✓</span> Yes</span>
                          } @else {
                            <span class="compare-no"><span aria-hidden="true">✕</span> No</span>
                          }
                        }
                      }
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="compare-bar">
          <div class="compare-bar__copy">
            <span class="compare-bar__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 3l7 3v6c0 5-3.2 8.2-7 9.5C8.2 20.2 5 17 5 12V6l7-3z" fill="none" stroke="currentColor" stroke-width="1.5"/>
                <path d="M9 12l2.2 2.2L16 9.4" fill="none" stroke="currentColor" stroke-width="1.6"/>
              </svg>
            </span>
            <div>
              <strong>Still deciding?</strong>
              <p>Shortlist your favourites and compare at your convenience.</p>
            </div>
          </div>
          <div class="compare-bar__actions">
            <button class="btn btn-ghost" type="button" (click)="saveLocal()">♡ Save Comparison</button>
            <button class="btn btn-primary" type="button" (click)="requestQuotes()" [disabled]="sending">
              {{ sending ? 'Sending…' : 'Request Quotes from All (' + venues.length + ') →' }}
            </button>
          </div>
        </div>
        @if (notice) { <p class="notice">{{ notice }}</p> }
        @if (error) { <p class="error">{{ error }}</p> }
      }
    </section>
  `
})
export class CompareComponent implements OnInit {
  venues: VenueSummary[] = [];
  loading = true;
  sending = false;
  notice = '';
  error = '';
  broken = new Set<number>();

  readonly rows: CompareRow[] = [
    { label: 'Price Range', kind: 'price' },
    { label: 'Guest Capacity', kind: 'capacity' },
    { label: 'Parking', kind: 'facility', keys: ['Parking'] },
    { label: 'Catering', kind: 'facility', keys: ['Catering'] },
    { label: 'AC / Air Cooled', kind: 'facility', keys: ['AC', 'Air Cooled'] },
    { label: 'Outdoor Space', kind: 'facility', keys: ['Outdoor Space'] },
    { label: 'Decoration', kind: 'facility', keys: ['Decoration'] },
    { label: 'DJ Available', kind: 'facility', keys: ['DJ'] },
    { label: 'Rooms Available', kind: 'facility', keys: ['Rooms'] },
    { label: 'Ratings', kind: 'rating' },
    { label: 'Reviews', kind: 'reviews' }
  ];

  constructor(
    private venueService: VenueService,
    private compare: CompareStore,
    private marketplace: MarketplaceService,
    private requirements: RequirementService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const ids = this.compare.ids();
    this.notice = '';
    this.error = '';
    if (!ids.length) {
      this.venues = [];
      this.loading = false;
      return;
    }
    this.loading = true;
    this.venueService.compare(ids).subscribe({
      next: res => {
        const order = new Map(ids.map((id, index) => [id, index]));
        this.venues = (res.data || []).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load venues. Please try again.';
        this.loading = false;
      }
    });
  }

  remove(id: number): void {
    this.compare.toggle(id);
    this.load();
  }

  markBroken(id: number): void {
    this.broken = new Set([...this.broken, id]);
  }

  imageFor(venue: VenueSummary): string {
    if (this.broken.has(venue.id) || !venue.primaryImageUrl) {
      return this.placeholder(venue.name);
    }
    return venue.primaryImageUrl;
  }

  rating(venue: VenueSummary): string {
    return Number(venue.rating || 0).toFixed(1);
  }

  hasFacility(venue: VenueSummary, keys: string[]): boolean {
    const set = new Set((venue.facilities || []).map(item => item.toLowerCase()));
    return keys.some(key => set.has(key.toLowerCase()));
  }

  saveLocal(): void {
    this.notice = 'Comparison saved on this device.';
    this.error = '';
  }

  requestQuotes(): void {
    const user = this.auth.user();
    if (!user || user.role !== 'CUSTOMER') {
      void this.router.navigate(['/login'], { queryParams: { role: 'CUSTOMER', redirect: '/compare' } });
      return;
    }
    const requirementId = this.requirements.rememberedId();
    if (!requirementId) {
      void this.router.navigate(['/find-venue']);
      return;
    }
    this.sending = true;
    this.error = '';
    this.marketplace.requestQuotes(requirementId, this.venues.map(item => item.id)).subscribe({
      next: res => {
        sessionStorage.setItem('manch.requestSent', JSON.stringify(res.data));
        void this.router.navigate(['/customer/request-sent', res.data.requirementId]);
      },
      error: err => {
        this.error = err.message || 'Unable to request quotes.';
        this.sending = false;
      }
    });
  }

  private placeholder(name: string): string {
    const letter = encodeURIComponent((name || 'V').charAt(0).toUpperCase());
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect fill="%23f3e7d2" width="100%" height="100%"/><text x="50%" y="54%" text-anchor="middle" font-size="64" fill="%238a6a32" font-family="Georgia">${letter}</text></svg>`;
    return `data:image/svg+xml,${svg}`;
  }
}
