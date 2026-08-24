import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Wallet, WalletTransaction } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-wallet',
  standalone: true,
  imports: [RouterLink, InrPipe, FormsModule],
  template: `
    <section class="pwallet">
      <header class="pdash-hero">
        <div>
          <h1>Venue wallet</h1>
          <p>Track your earnings and wallet balance.</p>
        </div>
        <div class="pdash-hero__art" aria-hidden="true">
          <svg viewBox="0 0 220 160" role="presentation">
            <ellipse cx="160" cy="142" rx="40" ry="10" fill="#ead9b8" opacity=".45"/>
            <rect x="58" y="42" width="112" height="72" rx="16" fill="#fff" stroke="#e4d6c0"/>
            <rect x="58" y="42" width="112" height="22" fill="#c4a574"/>
            <circle cx="148" cy="86" r="10" fill="none" stroke="#c4a574" stroke-width="3"/>
            <path d="M28 118c10-22 30-16 36 0 8-16 26-12 28 6-18-4-32 10-36 22-14-6-26-8-28-28z" fill="#d8c4a2" opacity=".75"/>
          </svg>
        </div>
      </header>

      @if (loading) {
        <div class="pdash-kpis pdash-kpis--skel" aria-busy="true" aria-label="Loading wallet">
          <div></div><div></div><div></div>
        </div>
        <div class="pleads-board--skel"></div>
      } @else if (error && !wallet) {
        <div class="pleads-empty" role="alert">
          <h2>Unable to load wallet</h2>
          <p>Something went wrong while loading your wallet.</p>
          <button class="btn btn-primary" type="button" (click)="load()">Try Again</button>
        </div>
      } @else {
        @if (error) { <p class="error">{{ error }}</p> }
        @if (notice) { <p class="notice">{{ notice }}</p> }

        <div class="pdash-kpis pwallet-kpis">
          <article class="pdash-kpi pdash-kpi--gold">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 10h18M16 14.5a1.5 1.5 0 1 1 0 .01" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Available Balance</p>
            <strong>{{ (wallet?.availableBalance || 0) | inr }}</strong>
            <small>Ready to withdraw</small>
          </article>
          <article class="pdash-kpi pdash-kpi--blue">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Held Balance</p>
            <strong>{{ (wallet?.heldBalance || 0) | inr }}</strong>
            <small>Processing &amp; upcoming</small>
          </article>
          <article class="pdash-kpi pdash-kpi--green">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 16l8-10 8 10H4z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 16v5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Total Earned</p>
            <strong>{{ (wallet?.totalEarned || 0) | inr }}</strong>
            <small>All time earnings</small>
          </article>
        </div>

        <div class="pwallet-actions">
          <div>
            <button class="btn btn-primary" type="button" (click)="withdraw()" [disabled]="withdrawing || !canWithdraw" [attr.aria-disabled]="!canWithdraw">
              {{ withdrawing ? 'Processing withdrawal...' : 'Withdraw to Bank' }}
            </button>
            <a class="btn btn-ghost" href="#wallet-transactions">View Transactions</a>
          </div>
          @if (!canWithdraw) {
            <p class="pwallet-hint">Withdrawal is unavailable until available balance is more than ₹0.</p>
          }
        </div>

        <section class="pleads-board" id="wallet-transactions">
          <header class="pwallet-txnhead">
            <div>
              <h2>Recent transactions</h2>
              <p>Earnings, holds and withdrawals for your venue.</p>
            </div>
          </header>
          <form class="pleads-toolbar" (submit)="$event.preventDefault()" aria-label="Filter transactions">
            <label class="pleads-search">
              <span class="sr-only">Search transactions</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 16l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
              <input type="search" [(ngModel)]="search" name="search" placeholder="Search description, type or reference..." />
            </label>
            <label class="pleads-dates">
              <span class="sr-only">Date range</span>
              <input type="date" [(ngModel)]="dateFrom" name="dateFrom" [attr.aria-label]="'From date'" />
              <input type="date" [(ngModel)]="dateTo" name="dateTo" [attr.aria-label]="'To date'" />
            </label>
            <label>
              <span class="sr-only">Type</span>
              <select [(ngModel)]="typeFilter" name="typeFilter">
                <option value="">All types</option>
                @for (type of types; track type) { <option [value]="type">{{ type }}</option> }
              </select>
            </label>
            <label>
              <span class="sr-only">Status</span>
              <select [(ngModel)]="statusFilter" name="statusFilter">
                <option value="">All status</option>
                @for (status of statuses; track status) { <option [value]="status">{{ status }}</option> }
              </select>
            </label>
          </form>

          @if (!(wallet?.recentTransactions || []).length) {
            <div class="pleads-empty">
              <div class="pleads-empty__art" aria-hidden="true">
                <svg viewBox="0 0 180 130" role="presentation">
                  <ellipse cx="90" cy="114" rx="46" ry="10" fill="#ead9b8" opacity=".5"/>
                  <rect x="50" y="36" width="80" height="52" rx="12" fill="#fff" stroke="#e4d6c0"/>
                  <circle cx="112" cy="70" r="8" fill="none" stroke="#c4a574" stroke-width="2"/>
                </svg>
              </div>
              <h2>No wallet activity yet</h2>
              <p>Your earnings and transactions will appear here.</p>
              <a class="btn btn-primary" routerLink="/partner/bookings">View Bookings</a>
            </div>
          } @else if (!filtered.length) {
            <div class="pleads-empty">
              <h2>No transactions match these filters</h2>
              <p>Try a different search, date range, type or status.</p>
              <button class="btn btn-ghost" type="button" (click)="clearFilters()">Reset filters</button>
            </div>
          } @else {
            <div class="ptxn">
              <div class="ptxn__head" aria-hidden="true">
                <span>Date</span><span>Description</span><span>Type</span><span>Amount</span><span>Status</span><span>Reference</span>
              </div>
              @for (txn of filtered; track txn.id) {
                <article class="ptxn__row">
                  <span>{{ formatDate(txn.createdAt) }}</span>
                  <span>{{ txn.description || txn.transactionType }}@if (txn.venueName) { <small> · {{ txn.venueName }}</small> }</span>
                  <span>{{ labelFor(txn.transactionType) }}</span>
                  <strong [class.is-neg]="txn.amount < 0" [class.is-pos]="txn.amount > 0">{{ txn.amount >= 0 ? '+' : '' }}{{ txn.amount | inr }}</strong>
                  <span>{{ labelFor(txn.status) }}</span>
                  <span>{{ txn.reference || '—' }}</span>
                </article>
              }
            </div>
          }
        </section>
      }
    </section>
  `
})
export class PartnerWalletComponent implements OnInit {
  wallet?: Wallet;
  error = '';
  notice = '';
  withdrawing = false;
  loading = true;
  search = '';
  dateFrom = '';
  dateTo = '';
  typeFilter = '';
  statusFilter = '';

  constructor(private marketplace: MarketplaceService) {}

  get canWithdraw(): boolean {
    return !!this.wallet?.availableBalance && this.wallet.availableBalance > 0;
  }

  get types(): string[] {
    return [...new Set((this.wallet?.recentTransactions || []).map(item => item.transactionType).filter(Boolean))];
  }

  get statuses(): string[] {
    return [...new Set((this.wallet?.recentTransactions || []).map(item => item.status).filter(Boolean))];
  }

  get filtered(): WalletTransaction[] {
    const query = this.search.trim().toLowerCase();
    return (this.wallet?.recentTransactions || []).filter(txn => {
      if (this.typeFilter && txn.transactionType !== this.typeFilter) return false;
      if (this.statusFilter && txn.status !== this.statusFilter) return false;
      const date = (txn.createdAt || '').slice(0, 10);
      if (this.dateFrom && date < this.dateFrom) return false;
      if (this.dateTo && date > this.dateTo) return false;
      if (!query) return true;
      return [txn.description, txn.transactionType, txn.reference, txn.venueName]
        .some(value => String(value || '').toLowerCase().includes(query));
    });
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.marketplace.wallet().subscribe({
      next: res => {
        this.wallet = res.data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load wallet.';
        this.loading = false;
      }
    });
  }

  withdraw(): void {
    if (!this.canWithdraw || this.withdrawing) return;
    this.withdrawing = true;
    this.error = '';
    this.notice = 'Processing withdrawal...';
    this.marketplace.withdrawWallet().subscribe({
      next: res => {
        this.wallet = res.data;
        this.withdrawing = false;
        this.notice = 'Withdrawal Successful';
      },
      error: () => {
        this.withdrawing = false;
        this.notice = '';
        this.error = 'Unable to process withdrawal.';
      }
    });
  }

  formatDate(value?: string): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  labelFor(value: string): string {
    return (value || '').toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  }

  clearFilters(): void {
    this.search = '';
    this.dateFrom = '';
    this.dateTo = '';
    this.typeFilter = '';
    this.statusFilter = '';
  }
}
