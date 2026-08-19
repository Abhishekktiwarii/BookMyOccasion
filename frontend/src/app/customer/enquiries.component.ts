import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lead } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { RequirementService } from '../core/services/requirement.service';
import { EventRequirement } from '../core/models/models';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-enquiries',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="section">
      <h1>My enquiries</h1>
      <div class="grid-2">
        <div>
          <h3>Event requirements</h3>
          @for (item of requirements; track item.id) {
            <article class="card row-card">
              <div>
                <strong>{{ item.eventType }} · {{ item.city }}</strong>
                <p class="muted">{{ item.eventDate }} · {{ item.guestCount }} guests · {{ item.minBudget | inr }}–{{ item.maxBudget | inr }}</p>
                <p class="muted">Status: {{ item.status }}</p>
              </div>
              <a class="btn btn-ghost" [routerLink]="['/recommendations', item.id]">Matches</a>
            </article>
          }
        </div>
        <div>
          <h3>Leads sent</h3>
          @for (lead of leads; track lead.id) {
            <article class="card row-card">
              <div>
                <strong>{{ lead.venueName }}</strong>
                <p class="muted">{{ lead.eventType }} · {{ lead.status }}</p>
              </div>
              <a class="btn btn-ghost" [routerLink]="['/venues', lead.venueId]">Venue</a>
            </article>
          }
        </div>
      </div>
    </section>
  `
})
export class EnquiriesComponent implements OnInit {
  requirements: EventRequirement[] = [];
  leads: Lead[] = [];

  constructor(private marketplace: MarketplaceService, private requirementService: RequirementService) {}

  ngOnInit(): void {
    this.requirementService.mine().subscribe(res => this.requirements = res.data || []);
    this.marketplace.customerLeads().subscribe(res => this.leads = res.data || []);
  }
}
