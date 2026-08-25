import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AdminWalletOverview } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-wallets',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, InrPipe],
  template: `
    <section class="admin-page">
      <p class="eyebrow">Finance</p>
      <h1>Wallets</h1>
      <nav class="admin-subnav" aria-label="Finance">
        <a routerLink="/admin/finance">Overview</a>
        <a routerLink="/admin/wallets" routerLinkActive="active">Wallets</a>
        <a routerLink="/admin/transactions">Transactions</a>
      </nav>
      @if (error) { <p class="error">{{ error }}</p> }
      <div class="metrics">
        <article class="metric"><span>Total held</span><strong>{{ data?.heldBalance | inr:true }}</strong><p class="muted tiny">{{ data?.heldBalance | inr }}</p></article>
        <article class="metric"><span>Total available</span><strong>{{ data?.availableBalance | inr:true }}</strong></article>
        <article class="metric"><span>Total released</span><strong>{{ data?.releasedBalance | inr:true }}</strong></article>
        <article class="metric"><span>Total withdrawn</span><strong>{{ data?.withdrawals | inr:true }}</strong></article>
        <article class="metric"><span>Pending settlements</span><strong>{{ data?.pendingSettlements || 0 }}</strong></article>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr><th>Venue</th><th>City</th><th>Held</th><th>Available</th><th>Withdrawn</th></tr>
          </thead>
          <tbody>
            @for (item of data?.venues || []; track item.venueId) {
              <tr>
                <td><a [routerLink]="['/venues', item.venueId]">{{ item.venueName }}</a></td>
                <td>{{ item.city }}</td>
                <td>{{ item.heldBalance | inr }}</td>
                <td>{{ item.availableBalance | inr }}</td>
                <td>{{ item.totalWithdrawn | inr }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class AdminWalletsComponent implements OnInit {
  data?: AdminWalletOverview;
  error = '';

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.marketplace.adminWallets().subscribe({
      next: res => this.data = res.data,
      error: err => this.error = err.message
    });
  }
}
