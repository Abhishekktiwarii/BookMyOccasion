import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Quote } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-quotes',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="admin-page">
      <h1>Quotes</h1>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Quote</th><th>Customer</th><th>Venue</th><th>Event</th>
              <th>Amount</th><th>Status</th><th>Created</th><th>Valid until</th>
            </tr>
          </thead>
          <tbody>
            @for (item of rows; track item.id) {
              <tr>
                <td><a [routerLink]="['/admin/quotes', item.id]">#{{ item.id }}</a></td>
                <td>{{ item.customerName }}</td>
                <td>{{ item.venueName }}</td>
                <td>{{ item.eventType }}</td>
                <td>{{ item.totalAmount | inr }}</td>
                <td><span class="admin-badge">{{ item.status }}</span></td>
                <td>{{ format(item.createdAt) }}</td>
                <td>{{ item.validUntil || '—' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class AdminQuotesComponent implements OnInit {
  rows: Quote[] = [];

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.marketplace.adminQuotes().subscribe(res => this.rows = res.data || []);
  }

  format(value?: string): string {
    return value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  }
}
