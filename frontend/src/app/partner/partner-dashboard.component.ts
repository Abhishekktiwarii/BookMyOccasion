import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PartnerDashboard } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';

@Component({
  selector: 'app-partner-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="section">
      <p class="eyebrow">Venue partner</p>
      <h1>{{ stats?.venueName }}</h1>
      <div class="metrics">
        <article class="metric"><span>New Leads</span><strong>{{ stats?.newLeads || 0 }}</strong></article>
        <article class="metric"><span>Active Leads</span><strong>{{ stats?.activeLeads || stats?.pendingLeads || 0 }}</strong></article>
        <article class="metric"><span>Quotes Sent</span><strong>{{ stats?.quotesSent || 0 }}</strong></article>
        <article class="metric"><span>Bookings</span><strong>{{ stats?.bookings || 0 }}</strong></article>
      </div>
      <h2>Manch wallet</h2>
      <div class="metrics">
        <article class="metric"><span>Available Balance</span><strong>{{ compact(stats?.availableBalance || 0) }}</strong></article>
        <article class="metric"><span>Held Balance</span><strong>{{ compact(stats?.heldBalance || 0) }}</strong></article>
        <article class="metric metric-wide"><span>Total Earned</span><strong>{{ compact(stats?.totalEarned || 0) }}</strong></article>
      </div>
      <div class="toolbar">
        <a routerLink="/partner/leads" class="btn btn-primary">View leads</a>
        <a routerLink="/partner/wallet" class="btn btn-ghost">Wallet</a>
        <a routerLink="/partner/quotes" class="btn btn-ghost">Quotes</a>
      </div>
      <h2>Recent leads</h2>
      @for (lead of stats?.recentLeads || []; track lead.id) {
        <article class="card row-card" [class.lead-card--new]="lead.status === 'NEW'">
          <div>
            @if (lead.status === 'NEW') { <p class="badge-inline">NEW LEAD</p> }
            <strong>{{ lead.eventType }} · {{ lead.city }}</strong>
            <p class="muted">{{ formatDate(lead.eventDate) }} · {{ lead.guestCount }} guests · {{ compact(lead.minBudget) }}–{{ compact(lead.maxBudget) }}</p>
          </div>
          <a class="btn btn-primary" [routerLink]="['/partner/leads', lead.id]">View Lead</a>
        </article>
      }
      @if (!stats?.recentLeads?.length) {
        <p class="muted">No leads yet. Qualified customer requests will appear here.</p>
      }
    </section>
  `
})
export class PartnerDashboardComponent implements OnInit {
  stats?: PartnerDashboard;

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.marketplace.partnerDashboard().subscribe(res => this.stats = res.data);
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
