import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VenueSummary } from '../core/models/models';
import { VenueService } from '../core/services/venue.service';
import { VenueCardComponent } from '../shared/components/venue-card.component';
import { CompareStore } from '../core/services/compare.store';

@Component({
  selector: 'app-venue-browse',
  standalone: true,
  imports: [FormsModule, VenueCardComponent],
  template: `
    <section class="section">
      <h1>Browse venues</h1>
      <label class="inline">City
        <select [(ngModel)]="city" (change)="load()">
          <option value="">All cities</option>
          @for (item of cities; track item) { <option [value]="item">{{ item }}</option> }
        </select>
      </label>
      <div class="grid-3">
        @for (venue of venues; track venue.id) {
          <app-venue-card [venue]="venue" [compared]="compare.has(venue.id)" (compare)="compare.toggle($event)" />
        }
      </div>
    </section>
  `
})
export class VenueBrowseComponent implements OnInit {
  venues: VenueSummary[] = [];
  cities: string[] = [];
  city = '';

  constructor(private venueService: VenueService, public compare: CompareStore) {}

  ngOnInit(): void {
    this.venueService.cities().subscribe(res => this.cities = res.data || []);
    this.load();
  }

  load(): void {
    this.venueService.list(this.city || undefined).subscribe(res => this.venues = res.data || []);
  }
}
