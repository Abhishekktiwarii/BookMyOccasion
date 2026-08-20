import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lead } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';

@Component({
  selector: 'app-partner-leads',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="section">
      <p class="eyebrow">Venue partner</p>
      <h1>Leads</h1>
      <div class="grid-2">
        @for (lead of leads; track lead.id) {
          <article class="card lead-card" [class.lead-card--new]="lead.status === 'NEW'">
            @if (lead.status === 'NEW') {
              <p class="badge-inline">NEW LEAD</p>
            } @else {
              <p class="eyebrow">{{ statusLabel(lead.status) }}</p>
            }
            <h3>{{ lead.eventType }}</h3>
            <p>{{ formatDate(lead.eventDate) }}</p>
            <p>{{ lead.guestCount }} Guests</p>
            <p class="price">{{ compact(lead.minBudget) }}–{{ compact(lead.maxBudget) }}</p>
            <p>{{ lead.city }}</p>
            <p class="muted">Requirements: {{ lead.facilities.join(', ') || lead.requirements || '—' }}</p>
            <p class="muted">Received {{ formatDate(lead.createdAt) }}</p>
            <a class="btn btn-primary" [routerLink]="['/partner/leads', lead.id]">View Lead</a>
          </article>
        }
      </div>
      @if (!leads.length) {
        <p class="muted">No leads yet. When customers request quotes, they appear here.</p>
      }
    </section>
  `
})
export class PartnerLeadsComponent implements OnInit {
  leads: Lead[] = [];

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.marketplace.partnerLeads().subscribe(res => this.leads = res.data || []);
  }

  statusLabel(status: string): string {
    switch (status) {
      case 'NEW': return 'NEW LEAD';
      case 'VIEWED': return 'Viewed';
      case 'QUOTE_SENT': return 'Quote sent';
      case 'REJECTED': return 'Rejected';
      case 'EXPIRED': return 'Expired';
      default: return status;
    }
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  compact(value: number): string {
    if (value >= 100000) {
      const lakhs = value / 100000;
      const text = Number.isInteger(lakhs) ? String(lakhs) : lakhs.toFixed(1).replace(/\.0$/, '');
      return `₹${text}L`;
    }
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  }
}
