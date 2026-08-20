import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Wallet } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-wallet',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="section">
      <p class="eyebrow">Manch wallet</p>
      <h1>Venue wallet</h1>
      @if (error) { <p class="error">{{ error }}</p> }
      @if (notice) { <p class="notice">{{ notice }}</p> }
      <div class="metrics">
        <article class="metric"><span>Available Balance</span><strong>{{ (wallet?.availableBalance || 0) | inr }}</strong></article>
        <article class="metric"><span>Held Balance</span><strong>{{ (wallet?.heldBalance || 0) | inr }}</strong></article>
        <article class="metric metric-wide"><span>Total Earned</span><strong>{{ (wallet?.totalEarned || 0) | inr }}</strong></article>
      </div>
      <button class="btn btn-primary" type="button" (click)="withdraw()" [disabled]="withdrawing || !(wallet?.availableBalance)">
        {{ withdrawing ? 'Processing withdrawal...' : 'Withdraw to Bank' }}
      </button>
      <h2>Recent transactions</h2>
      @for (txn of wallet?.recentTransactions || []; track txn.id) {
        <article class="card row-card">
          <div>
            <strong>{{ txn.amount >= 0 ? '+' : '' }}{{ txn.amount | inr }}</strong>
            <p class="muted">{{ txn.description || txn.transactionType }} · {{ txn.venueName }}</p>
            @if (txn.reference) { <p class="tiny muted">{{ txn.reference }}</p> }
          </div>
          <span>{{ txn.transactionType }}</span>
        </article>
      }
      @if (!wallet?.recentTransactions?.length) {
        <p class="muted">No wallet activity yet.</p>
      }
      <a class="btn btn-ghost" routerLink="/partner/bookings">Venue bookings</a>
    </section>
  `
})
export class PartnerWalletComponent implements OnInit {
  wallet?: Wallet;
  error = '';
  notice = '';
  withdrawing = false;

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.marketplace.wallet().subscribe({
      next: res => this.wallet = res.data,
      error: err => this.error = err.message
    });
  }

  withdraw(): void {
    this.withdrawing = true;
    this.error = '';
    this.notice = 'Processing withdrawal...';
    this.marketplace.withdrawWallet().subscribe({
      next: res => {
        this.wallet = res.data;
        this.withdrawing = false;
        this.notice = 'Withdrawal Successful';
      },
      error: err => {
        this.withdrawing = false;
        this.notice = '';
        this.error = err.message;
      }
    });
  }
}
