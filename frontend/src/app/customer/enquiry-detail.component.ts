import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EventRequirement, Lead, Quote } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { RequirementService } from '../core/services/requirement.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-enquiry-detail',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    @if (requirement) {
      <section class="page-narrow">
        <p class="eyebrow">Enquiry</p>
        <h1>{{ requirement.eventType }} in {{ requirement.city }}</h1>
        <article class="card">
          <p><strong>Date:</strong> {{ formatDate(requirement.eventDate) }}</p>
          <p><strong>Guests:</strong> {{ requirement.guestCount }}</p>
          <p><strong>Budget:</strong> {{ requirement.minBudget | inr }} – {{ requirement.maxBudget | inr }}</p>
          <p><strong>Status:</strong> {{ statusLabel }}</p>
          @if (requirement.facilities.length) {
            <p><strong>Requirements:</strong> {{ requirement.facilities.join(', ') }}</p>
          }
          @if (requirement.requirements) {
            <p>{{ requirement.requirements }}</p>
          }
        </article>

        <article class="card">
          <h3>Preferred venue</h3>
          @if (preferred) {
            <p><strong>{{ preferred.venueName }}</strong></p>
            <p class="muted">{{ preferred.venueCity }}</p>
            <a class="btn btn-ghost" [routerLink]="['/venues', preferred.venueId]">View venue</a>
          } @else {
            <p class="muted">No preferred venue was attached to this enquiry yet.</p>
          }
        </article>

        <article class="card">
          <h3>Venues contacted</h3>
          <p class="muted">{{ leads.length }} venue{{ leads.length === 1 ? '' : 's' }} · {{ quotes.length }} quote{{ quotes.length === 1 ? '' : 's' }}</p>
          @for (lead of leads; track lead.id) {
            <p>{{ lead.venueName }} <span class="muted">· {{ leadLabel(lead.status) }}</span></p>
          }
          <a class="btn btn-primary" routerLink="/customer/quotes">View quotes</a>
          @if (!leads.length) {
            <p class="muted">Quotes have not been requested yet.</p>
            <a class="btn btn-primary" [routerLink]="['/recommendations', requirement.id]">See matches</a>
          }
        </article>
      </section>
    }
  `
})
export class EnquiryDetailComponent implements OnInit {
  requirement?: EventRequirement;
  leads: Lead[] = [];
  quotes: Quote[] = [];

  constructor(
    private route: ActivatedRoute,
    private requirements: RequirementService,
    private marketplace: MarketplaceService,
    private auth: AuthService
  ) {}

  get preferred(): Lead | undefined {
    return this.leads.find(item => item.preferred) || this.leads[0];
  }

  get statusLabel(): string {
    if (this.quotes.length > 0) {
      return this.quotes.length === 1 ? '1 Quote Received' : `${this.quotes.length} Quotes Received`;
    }
    return this.leads.length ? 'Quotes Pending' : 'Brief saved';
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.requirements.get(id).subscribe(res => this.requirement = res.data);
    const user = this.auth.user();
    if (!user) return;
    this.marketplace.customerLeads(user.id).subscribe(res => {
      this.leads = (res.data || []).filter(item => item.requirementId === id);
    });
    this.marketplace.quotesForCustomer(user.id).subscribe(res => {
      this.quotes = (res.data || []).filter(item => item.requirementId === id);
    });
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  leadLabel(status: string): string {
    switch (status) {
      case 'NEW': return 'New';
      case 'VIEWED': return 'Viewed';
      case 'QUOTE_SENT': return 'Quote sent';
      case 'REJECTED': return 'Rejected';
      case 'EXPIRED': return 'Expired';
      default: return status;
    }
  }
}
