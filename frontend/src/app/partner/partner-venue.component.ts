import { Component, OnInit } from '@angular/core';
import { VenueSummary } from '../core/models/models';
import { VenueService } from '../core/services/venue.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-venue',
  standalone: true,
  imports: [InrPipe],
  template: `
    <section class="section">
      <h1>Venue profile</h1>
      @for (venue of venues; track venue.id) {
        <article class="card">
          <h3>{{ venue.name }} @if (venue.verified) { <span class="badge badge-ink">Verified</span> }</h3>
          <p>{{ venue.address }}</p>
          <p>{{ venue.minCapacity }}–{{ venue.maxCapacity }} guests · {{ venue.minPrice | inr }}–{{ venue.maxPrice | inr }}</p>
          <div class="chips">
            @for (item of venue.facilities; track item) { <span class="chip">{{ item }}</span> }
          </div>
        </article>
      }
    </section>
  `
})
export class PartnerVenueComponent implements OnInit {
  venues: VenueSummary[] = [];

  constructor(private venueService: VenueService) {}

  ngOnInit(): void {
    this.venueService.partnerVenues().subscribe(res => this.venues = res.data || []);
  }
}
