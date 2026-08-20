import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { WalletTransaction } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-transaction-detail',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="admin-page">
      <a routerLink="/admin/transactions">← Transactions</a>
      @if (error) { <p class="error">{{ error }}</p> }
      @if (txn) {
        <h1>Transaction #{{ txn.id }}</h1>
        <p class="muted">Balances cannot be changed manually in this MVP.</p>
        <dl class="success-meta">
          <div><dt>Venue</dt><dd>{{ txn.venueName }}</dd></div>
          <div><dt>Booking</dt><dd>{{ txn.bookingId || '—' }}</dd></div>
          <div><dt>Type</dt><dd>{{ txn.transactionType }}</dd></div>
          <div><dt>Amount</dt><dd>{{ txn.amount | inr }}</dd></div>
          <div><dt>Status</dt><dd>{{ txn.status }}</dd></div>
          <div><dt>Reference</dt><dd>{{ txn.reference || '—' }}</dd></div>
          <div><dt>Date</dt><dd>{{ format(txn.createdAt) }}</dd></div>
        </dl>
        <p>{{ txn.description }}</p>
        @if (txn.bookingId) {
          <a class="btn btn-primary" [routerLink]="['/admin/bookings', txn.bookingId]">Open booking</a>
        }
      }
    </section>
  `
})
export class AdminTransactionDetailComponent implements OnInit {
  txn?: WalletTransaction;
  error = '';

  constructor(private route: ActivatedRoute, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.marketplace.adminTransaction(id).subscribe({
      next: res => this.txn = res.data,
      error: err => this.error = err.message
    });
  }

  format(value?: string): string {
    return value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  }
}
