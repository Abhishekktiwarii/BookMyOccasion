import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { VenueDetail } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { VenueService } from '../core/services/venue.service';
import { RequirementService } from '../core/services/requirement.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { CompareStore } from '../core/services/compare.store';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-venue-detail',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    @if (venue) {
      <section class="detail">
        <div class="gallery">
          @for (image of venue.imageUrls; track image) {
            <img [src]="image" [alt]="venue.name" />
          }
        </div>
        <div class="detail__grid">
          <div>
            <p class="eyebrow">{{ venue.city }} · {{ venue.area }}</p>
            <h1>{{ venue.name }} @if (venue.verified) { <span class="badge badge-ink">Verified</span> }</h1>
            <p class="rating">★ {{ venue.rating }} · {{ venue.reviewCount }} reviews</p>
            <p>{{ venue.description }}</p>
            <h3>Facilities</h3>
            <div class="chips">
              @for (item of venue.facilities; track item) { <span class="chip">{{ item }}</span> }
            </div>
            <h3>Packages</h3>
            <p>{{ venue.packagesNotes || 'Custom packages shared with quote.' }}</p>
            <h3>Reviews</h3>
            @for (review of venue.reviews; track review.id) {
              <article class="review">
                <strong>{{ review.customerName }}</strong>
                <span>★ {{ review.rating }}</span>
                <p>{{ review.comment }}</p>
              </article>
            }
            @if (!venue.reviews.length) { <p class="muted">No reviews yet.</p> }
          </div>
          <aside class="card sticky quote-cta">
            <p class="muted">Capacity</p>
            <p><strong>{{ venue.minCapacity }}–{{ venue.maxCapacity }} guests</strong></p>
            <p class="muted">Price range</p>
            <p class="price">{{ venue.minPrice | inr }} – {{ venue.maxPrice | inr }}</p>
            <p class="muted">{{ venue.address }}</p>
            @if (error) { <p class="error">{{ error }}</p> }
            <button class="btn btn-primary btn-block btn-lg" type="button" (click)="requestQuote()" [disabled]="sending">
              {{ sending ? 'Sending request…' : 'Request Quote' }}
            </button>
            <p class="muted tiny quote-cta__hint">We’ll share your event brief with this venue and up to 5 other strong matches.</p>
            <button class="btn btn-ghost btn-block" type="button" (click)="toggleCompare()">{{ compared ? 'Remove from compare' : 'Compare' }}</button>
            <a class="btn btn-ghost btn-block" routerLink="/compare">Open compare</a>
          </aside>
        </div>
      </section>
    }
  `
})
export class VenueDetailComponent implements OnInit {
  venue?: VenueDetail;
  compared = false;
  sending = false;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService,
    private venues: VenueService,
    private requirements: RequirementService,
    private marketplace: MarketplaceService,
    private compare: CompareStore
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.venues.get(id).subscribe(res => {
      this.venue = res.data;
      this.compared = this.compare.has(id);
    });
  }

  toggleCompare(): void {
    if (!this.venue) return;
    this.compare.toggle(this.venue.id);
    this.compared = this.compare.has(this.venue.id);
  }

  requestQuote(): void {
    if (!this.venue) return;
    const user = this.auth.user();
    if (!user || user.role !== 'CUSTOMER') {
      void this.router.navigate(['/login'], { queryParams: { role: 'CUSTOMER', redirect: `/venues/${this.venue.id}` } });
      return;
    }
    const requirementId = this.requirements.rememberedId();
    if (!requirementId) {
      void this.router.navigate(['/find-venue']);
      return;
    }
    this.sending = true;
    this.error = '';
    this.marketplace.requestLead({
      customerId: user.id,
      eventRequirementId: requirementId,
      preferredVenueId: this.venue.id
    }).subscribe({
      next: res => {
        sessionStorage.setItem('manch.requestSent', JSON.stringify(res.data));
        void this.router.navigate(['/customer/request-sent', res.data.requirementId]);
      },
      error: err => {
        this.error = err.message || 'Could not send your request.';
        this.sending = false;
      }
    });
  }
}
