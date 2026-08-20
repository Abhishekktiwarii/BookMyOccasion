import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Invoice } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-invoice',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="page-narrow invoice-page">
      @if (error) { <p class="error">{{ error }}</p> }
      @if (invoice) {
        <article class="card invoice-sheet">
          <p class="eyebrow">Manch</p>
          <h1>Booking invoice</h1>
          <p><strong>{{ invoice.invoiceNumber }}</strong></p>
          <dl class="success-meta">
            <div><dt>Customer</dt><dd>{{ invoice.customerName }}</dd></div>
            <div><dt>Venue</dt><dd>{{ invoice.venueName }}</dd></div>
            <div><dt>Event</dt><dd>{{ invoice.eventType }}</dd></div>
            <div><dt>Date</dt><dd>{{ formatDate(invoice.eventDate) }}</dd></div>
            <div><dt>Total venue value</dt><dd>{{ invoice.totalAmount | inr }}</dd></div>
            <div><dt>Paid through Manch</dt><dd>{{ invoice.amountPaid | inr }}</dd></div>
            <div><dt>Remaining payable to venue</dt><dd>{{ invoice.balanceAmount | inr }}</dd></div>
            <div><dt>Manch commission</dt><dd>{{ invoice.commission | inr }}</dd></div>
            <div><dt>Payment type</dt><dd>{{ invoice.paymentTypeLabel || invoice.paymentType }}</dd></div>
            <div><dt>Status</dt><dd>{{ invoice.status }}</dd></div>
          </dl>
        </article>
        <div class="toolbar">
          <button class="btn btn-primary" type="button" (click)="print()">Download Invoice</button>
          <a class="btn btn-ghost" [routerLink]="['/customer/bookings', invoice.bookingId]">View Booking</a>
        </div>
      }
    </section>
  `
})
export class InvoiceComponent implements OnInit {
  invoice?: Invoice;
  error = '';

  constructor(private route: ActivatedRoute, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.marketplace.invoice(id).subscribe({
      next: res => this.invoice = res.data,
      error: err => this.error = err.message
    });
  }

  print(): void {
    window.print();
  }

  formatDate(value?: string): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
