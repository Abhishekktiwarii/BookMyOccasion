import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AdminDashboard } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-finance',
  standalone: true,
  imports: [InrPipe, RouterLink, RouterLinkActive],
  template: `
    <section class="admin-page">
      <p class="eyebrow">Finance</p>
      <h1>Financial overview</h1>
      <nav class="admin-subnav" aria-label="Finance">
        <a routerLink="/admin/finance" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Overview</a>
        <a routerLink="/admin/wallets" routerLinkActive="active">Wallets</a>
        <a routerLink="/admin/transactions" routerLinkActive="active">Transactions</a>
      </nav>
      @if (error) { <p class="error">{{ error }}</p> }
      <div class="metrics">
        <article class="metric"><span>Total GMV</span><strong>{{ (stats?.gmv ?? stats?.totalGmv) | inr:true }}</strong><p class="muted tiny">{{ (stats?.gmv ?? stats?.totalGmv) | inr }}</p></article>
        <article class="metric"><span>Manch revenue</span><strong>{{ (stats?.manchRevenue ?? stats?.platformRevenue) | inr:true }}</strong><p class="muted tiny">{{ (stats?.manchRevenue ?? stats?.platformRevenue) | inr }}</p></article>
        <article class="metric"><span>Customer payments</span><strong>{{ stats?.customerPayments | inr:true }}</strong></article>
        <article class="metric"><span>Held balance</span><strong>{{ stats?.heldBalance | inr:true }}</strong></article>
        <article class="metric"><span>Released</span><strong>{{ stats?.releasedBalance | inr:true }}</strong></article>
        <article class="metric"><span>Withdrawals</span><strong>{{ stats?.withdrawals | inr:true }}</strong></article>
      </div>
      @if (stats?.monthly?.length) {
        <section class="card">
          <h2>Manch revenue over time</h2>
          <div class="admin-bars">
            @for (row of stats!.monthly!; track row.label) {
              <div class="admin-bar">
                <span>{{ row.label }}</span>
                <i [style.width.%]="barWidth(row.revenue, maxRevenue)"></i>
                <em>{{ row.revenue | inr:true }}</em>
              </div>
            }
          </div>
        </section>
      } @else {
        <p class="muted">Not enough data yet.</p>
      }
    </section>
  `
})
export class AdminFinanceComponent implements OnInit {
  stats?: AdminDashboard;
  error = '';

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.marketplace.adminDashboard().subscribe({
      next: res => this.stats = res.data,
      error: err => this.error = err.message
    });
  }

  get maxRevenue(): number {
    return Math.max(1, ...(this.stats?.monthly || []).map(item => item.revenue || 0));
  }

  barWidth(value: number, max: number): number {
    return Math.max(4, Math.round((value / max) * 100));
  }
}
