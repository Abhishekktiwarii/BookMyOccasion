import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PartnerDashboard } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-dashboard',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="section">
      <p class="eyebrow">Venue partner</p>
      <h1>{{ stats?.venueName }}</h1>
      <div class="metrics">
        <article class="metric"><span>Total leads</span><strong>{{ stats?.totalLeads || 0 }}</strong></article>
        <article class="metric"><span>Pending leads</span><strong>{{ stats?.pendingLeads || 0 }}</strong></article>
        <article class="metric"><span>Quotes sent</span><strong>{{ stats?.quotesSent || 0 }}</strong></article>
        <article class="metric"><span>Bookings</span><strong>{{ stats?.bookings || 0 }}</strong></article>
        <article class="metric metric-wide"><span>Estimated revenue</span><strong>{{ stats?.estimatedRevenue | inr }}</strong></article>
      </div>
      <div class="toolbar">
        <a routerLink="/partner/leads" class="btn btn-primary">View leads</a>
        <a routerLink="/partner/quotes" class="btn btn-ghost">Quotes</a>
      </div>
    </section>
  `
})
export class PartnerDashboardComponent implements OnInit {
  stats?: PartnerDashboard;

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.marketplace.partnerDashboard().subscribe(res => this.stats = res.data);
  }
}
