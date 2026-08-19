import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminDashboard } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="section">
      <p class="eyebrow">Admin</p>
      <h1>Marketplace snapshot</h1>
      <div class="metrics">
        <article class="metric"><span>Total venues</span><strong>{{ stats?.totalVenues || 0 }}</strong></article>
        <article class="metric"><span>Customers</span><strong>{{ stats?.totalCustomers || 0 }}</strong></article>
        <article class="metric"><span>Active leads</span><strong>{{ stats?.activeLeads || 0 }}</strong></article>
        <article class="metric"><span>Quotes</span><strong>{{ stats?.totalQuotes || 0 }}</strong></article>
        <article class="metric"><span>Bookings</span><strong>{{ stats?.totalBookings || 0 }}</strong></article>
        <article class="metric metric-wide"><span>Total GMV</span><strong>{{ stats?.totalGmv | inr }}</strong></article>
        <article class="metric metric-wide"><span>BookMyOccasion revenue</span><strong>{{ stats?.platformRevenue | inr }}</strong></article>
      </div>
      <div class="toolbar">
        <a routerLink="/admin/venues" class="btn btn-primary">Manage venues</a>
        <a routerLink="/admin/bookings" class="btn btn-ghost">Bookings</a>
      </div>
    </section>
  `
})
export class AdminDashboardComponent implements OnInit {
  stats?: AdminDashboard;

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.marketplace.adminDashboard().subscribe(res => this.stats = res.data);
  }
}
