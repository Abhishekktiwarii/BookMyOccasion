import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EventRequirement, VenueSummary } from '../core/models/models';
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
      <p class="eyebrow">Top matches</p>
      <h1>Venues curated for your occasion</h1>
      @if (requirement) {
        <p class="lead">{{ requirement.eventType }} in {{ requirement.city }} · {{ requirement.guestCount }} guests · {{ requirement.minBudget | inr }}–{{ requirement.maxBudget | inr }}</p>
      }
      <div class="toolbar">
        <button class="btn btn-primary" type="button" (click)="requestAll()" [disabled]="sending">
          {{ sending ? 'Sending…' : 'Request Quote from top 6' }}
        </button>
        <a routerLink="/compare" class="btn btn-ghost">Compare selected</a>
      </div>
      @if (confirmation) {
        <div class="notice">{{ confirmation }} <a routerLink="/enquiries">View enquiries</a></div>
      }
      @if (error) { <p class="error">{{ error }}</p> }
      <div class="grid-3">
        @for (venue of venues; track venue.id) {
          <app-venue-card [venue]="venue" [compared]="compare.has(venue.id)" (compare)="onCompare($event)" />
        }
      </div>
    </section>
  `
})
export class RecommendationsComponent implements OnInit {
  requirementId = 0;
  requirement?: EventRequirement;
  venues: VenueSummary[] = [];
  sending = false;
  confirmation = '';
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private requirements: RequirementService,
    private marketplace: MarketplaceService,
    public compare: CompareStore
  ) {}

  ngOnInit(): void {
    this.requirementId = Number(this.route.snapshot.paramMap.get('id'));
    this.requirements.remember(this.requirementId);
    this.requirements.get(this.requirementId).subscribe(res => this.requirement = res.data);
    this.requirements.recommendations(this.requirementId).subscribe(res => this.venues = res.data || []);
  }

  onCompare(id: number): void {
    this.compare.toggle(id);
  }

  requestAll(): void {
    this.sending = true;
    this.error = '';
    this.marketplace.requestQuotes(this.requirementId).subscribe({
      next: res => {
        this.confirmation = res.data.confirmationMessage;
        this.sending = false;
      },
      error: err => {
        this.error = err.message;
        this.sending = false;
      }
    });
  }
}
