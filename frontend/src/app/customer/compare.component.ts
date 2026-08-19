import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VenueSummary } from '../core/models/models';
import { VenueService } from '../core/services/venue.service';
import { CompareStore } from '../core/services/compare.store';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-compare',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="section">
      <h1>Compare venues</h1>
      <p class="lead">Up to 3 venues side by side.</p>
      @if (!venues.length) {
        <p class="muted">Select Compare on venue cards to add them here. <a routerLink="/find-venue">Find venues</a></p>
      }
      <div class="compare-grid">
        @for (venue of venues; track venue.id) {
          <article class="card">
            <img [src]="venue.primaryImageUrl" [alt]="venue.name" />
            <h3>{{ venue.name }}</h3>
            <p>{{ venue.city }}, {{ venue.area }}</p>
            <p>★ {{ venue.rating }}</p>
            <p>{{ venue.minCapacity }}–{{ venue.maxCapacity }} guests</p>
            <p class="price">{{ venue.minPrice | inr }} – {{ venue.maxPrice | inr }}</p>
            <div class="chips">
              @for (item of venue.facilities; track item) { <span class="chip">{{ item }}</span> }
            </div>
            <a class="btn btn-primary" [routerLink]="['/venues', venue.id]">View details</a>
            <button class="btn btn-ghost" type="button" (click)="remove(venue.id)">Remove</button>
          </article>
        }
      </div>
    </section>
  `
})
export class CompareComponent implements OnInit {
  venues: VenueSummary[] = [];

  constructor(private venueService: VenueService, private compare: CompareStore) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const ids = this.compare.ids();
    if (!ids.length) {
      this.venues = [];
      return;
    }
    this.venueService.compare(ids).subscribe(res => this.venues = res.data || []);
  }

  remove(id: number): void {
    this.compare.toggle(id);
    this.load();
  }
}
