import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lead } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-leads',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="section">
      <h1>Leads</h1>
      @for (lead of leads; track lead.id) {
        <article class="card row-card">
          <div>
            <strong>{{ lead.customerName }} · {{ lead.eventType }}</strong>
            <p class="muted">{{ lead.city }} · {{ lead.eventDate }} · {{ lead.guestCount }} guests · {{ lead.minBudget | inr }}–{{ lead.maxBudget | inr }}</p>
            <p class="muted">{{ lead.venueName }} · {{ lead.status }}</p>
          </div>
          <a class="btn btn-primary" [routerLink]="['/partner/leads', lead.id]">{{ lead.quoted ? 'View' : 'Send Quote' }}</a>
        </article>
      }
      @if (!leads.length) { <p class="muted">No leads yet. When customers request quotes, they appear here.</p> }
    </section>
  `
})
export class PartnerLeadsComponent implements OnInit {
  leads: Lead[] = [];

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.marketplace.partnerLeads().subscribe(res => this.leads = res.data || []);
  }
}
