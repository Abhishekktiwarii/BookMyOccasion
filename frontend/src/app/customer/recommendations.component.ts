import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EventRequirement, VenueRecommendation, VenueSummary } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { RequirementService } from '../core/services/requirement.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { VenueCardComponent } from '../shared/components/venue-card.component';
import { CompareStore } from '../core/services/compare.store';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-recommendations',
  standalone: true,
  imports: [VenueCardComponent, RouterLink, InrPipe],
  template: `
    <section class="section">
      <p class="eyebrow">Top Matches for You</p>
      <h1>Venues curated for your occasion</h1>
      @if (requirement) {
        <p class="lead">{{ requirement.eventType }} in {{ requirement.city }} · {{ requirement.guestCount }} guests · {{ requirement.minBudget | inr }}–{{ requirement.maxBudget | inr }}</p>
      }
      @if (!loading && totalElements === 0) {
        <p class="lead">We could not find venues matching this brief in the selected city.</p>
      }
      @if (totalElements > 0) {
        <p class="lead">{{ supportingText }}</p>
      }
      <div class="toolbar">
        <button class="btn btn-primary" type="button" (click)="requestAll()" [disabled]="sending || topMatches.length === 0">
          {{ sending ? 'Sending…' : 'Request Quote from top 6' }}
        </button>
        <a routerLink="/compare" class="btn btn-ghost">Compare selected</a>
      </div>
      @if (confirmation) {
        <div class="notice">{{ confirmation }} <a routerLink="/customer/enquiries">View enquiries</a></div>
      }
      @if (error) { <p class="error">{{ error }}</p> }

      @if (topMatches.length > 0) {
        <div class="grid-3">
          @for (venue of topMatches; track venue.id) {
            <app-venue-card [venue]="venue" [requirementId]="requirementId" [compared]="compare.has(venue.id)" (compare)="onCompare($event)" />
          }
        </div>
      }

      @if (moreMatches.length > 0) {
        <div class="recs-more-head">
          <p class="eyebrow">More matching venues</p>
          <h2>Broader marketplace results</h2>
        </div>
        <div class="grid-3">
          @for (venue of moreMatches; track venue.id) {
            <app-venue-card [venue]="venue" [requirementId]="requirementId" [compared]="compare.has(venue.id)" (compare)="onCompare($event)" />
          }
        </div>
      }

      @if (hasNext) {
        <div class="explore-more">
          <button class="btn btn-primary btn-lg" type="button" (click)="exploreMore()" [disabled]="loadingMore">
            {{ loadingMore ? 'Loading…' : (moreMatches.length === 0 ? 'Explore More Venues' : 'View More Venues →') }}
          </button>
        </div>
      }
    </section>
  `
})
export class RecommendationsComponent implements OnInit {
  requirementId = 0;
  requirement?: EventRequirement;
  venues: VenueSummary[] = [];
  page = 0;
  size = 6;
  totalElements = 0;
  hasNext = false;
  loading = true;
  loadingMore = false;
  sending = false;
  confirmation = '';
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService,
    private requirements: RequirementService,
    private marketplace: MarketplaceService,
    public compare: CompareStore
  ) {}

  get topMatches(): VenueSummary[] {
    return this.venues.slice(0, this.size);
  }

  get moreMatches(): VenueSummary[] {
    return this.venues.slice(this.size);
  }

  get supportingText(): string {
    if (this.totalElements <= this.size) {
      const noun = this.totalElements === 1 ? 'venue' : 'venues';
      return `We found ${this.totalElements} ${noun} matching your requirements.`;
    }
    return `We found ${this.totalElements} venues matching your requirements. Here are the 6 most relevant.`;
  }

  ngOnInit(): void {
    this.requirementId = Number(this.route.snapshot.paramMap.get('id'));
    this.requirements.remember(this.requirementId);
    this.requirements.get(this.requirementId).subscribe(res => this.requirement = res.data);
    this.loadPage(0, false);
  }

  onCompare(id: number): void {
    this.compare.toggle(id);
  }

  exploreMore(): void {
    if (!this.hasNext || this.loadingMore) {
      return;
    }
    this.loadPage(this.page + 1, true);
  }

  requestAll(): void {
    const preferred = this.topMatches[0];
    const user = this.auth.user();
    if (!preferred || !user) {
      return;
    }
    this.sending = true;
    this.error = '';
    this.marketplace.requestLead({
      customerId: user.id,
      eventRequirementId: this.requirementId,
      preferredVenueId: preferred.id
    }).subscribe({
      next: res => {
        sessionStorage.setItem('manch.requestSent', JSON.stringify(res.data));
        void this.router.navigate(['/customer/request-sent', res.data.requirementId]);
      },
      error: err => {
        this.error = err.message;
        this.sending = false;
      }
    });
  }

  private loadPage(page: number, append: boolean): void {
    if (append) {
      this.loadingMore = true;
    } else {
      this.loading = true;
    }
    this.requirements.recommendations(this.requirementId, page, this.size).subscribe({
      next: res => {
        const batch = (res.data?.content || []).map(item => this.toSummary(item));
        this.venues = append ? [...this.venues, ...batch] : batch;
        this.page = res.data?.page ?? page;
        this.totalElements = res.data?.totalElements ?? 0;
        this.hasNext = !!res.data?.hasNext;
        this.loading = false;
        this.loadingMore = false;
      },
      error: err => {
        this.error = err.message || 'Could not load matching venues.';
        this.loading = false;
        this.loadingMore = false;
      }
    });
  }

  private toSummary(item: VenueRecommendation): VenueSummary {
    return {
      id: item.venueId,
      name: item.venueName,
      city: item.city,
      area: item.area,
      address: item.area,
      minCapacity: item.minCapacity,
      maxCapacity: item.maxCapacity,
      minPrice: item.minPrice,
      maxPrice: item.maxPrice,
      rating: item.rating,
      reviewCount: item.reviewCount,
      venueType: item.venueType,
      verified: !!item.verified,
      primaryImageUrl: item.primaryImage,
      facilities: item.facilities || [],
      matchPercent: Math.round(item.matchScore),
      matchScore: item.matchScore,
      matchingSummary: item.matchingSummary
    };
  }
}
