import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VenueService } from '../core/services/venue.service';
import { VenueSummary } from '../core/models/models';
import { VenueCardComponent } from '../shared/components/venue-card.component';
import { CompareStore } from '../core/services/compare.store';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, VenueCardComponent],
  template: `
    <section class="hero">
      <div class="hero__copy">
        <p class="eyebrow">Venue discovery, finally in one place</p>
        <h1>Tell us the occasion.<br />We’ll shortlist the venues.</h1>
        <p class="lead">Skip Google, Instagram and brokers. Submit your event once and get a curated shortlist of highly relevant venues — then request quotes, compare and book.</p>
        <div class="hero__cta">
          <a routerLink="/find-venue" class="btn btn-primary btn-lg">Find My Venue</a>
          <a routerLink="/venues" class="btn btn-ghost btn-lg">Browse venues</a>
        </div>
      </div>
      <div class="hero__panel">
        <p class="eyebrow">How BookMyOccasion works</p>
        <ol class="steps">
          <li><strong>Share requirements</strong> City, date, guests, budget and facilities.</li>
          <li><strong>Get a shortlist</strong> Deterministic matching ranks the top 6 venues.</li>
          <li><strong>Request quotes</strong> Only relevant venues receive your lead.</li>
          <li><strong>Compare & book</strong> Accept a quote. We calculate platform commission.</li>
        </ol>
      </div>
    </section>

    <section class="section">
      <div class="section__head">
        <div>
          <p class="eyebrow">Featured</p>
          <h2>Verified venues, ready to host</h2>
        </div>
        <a routerLink="/find-venue" class="btn btn-primary">Find My Venue</a>
      </div>
      <div class="grid-3">
        @for (venue of featured; track venue.id) {
          <app-venue-card [venue]="venue" [compared]="compare.has(venue.id)" (compare)="onCompare($event)" />
        }
      </div>
    </section>
  `
})
export class HomeComponent implements OnInit {
  featured: VenueSummary[] = [];

  constructor(private venues: VenueService, public compare: CompareStore) {}

  ngOnInit(): void {
    this.venues.featured().subscribe(res => this.featured = res.data || []);
  }

  onCompare(id: number): void {
    this.compare.toggle(id);
  }
}
