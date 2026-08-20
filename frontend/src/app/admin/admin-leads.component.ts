import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Lead } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

const STATUSES = ['NEW', 'VIEWED', 'QUOTE_SENT', 'REJECTED', 'EXPIRED'];

@Component({
  selector: 'app-admin-leads',
  standalone: true,
  imports: [FormsModule, RouterLink, InrPipe],
  template: `
    <section class="admin-page">
      <h1>Leads</h1>
      <div class="toolbar">
        <button class="btn" [class.btn-primary]="status === 'all'" [class.btn-ghost]="status !== 'all'" type="button" (click)="status = 'all'">All</button>
        @for (item of statuses; track item) {
          <button class="btn" [class.btn-primary]="status === item" [class.btn-ghost]="status !== item" type="button" (click)="status = item">{{ item }}</button>
        }
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Lead</th><th>Event</th><th>Customer</th><th>Venue</th><th>City</th>
              <th>Date</th><th>Guests</th><th>Budget</th><th>Status</th><th>Created</th>
            </tr>
          </thead>
          <tbody>
            @for (item of filtered; track item.id) {
              <tr>
                <td><a [routerLink]="['/admin/leads', item.id]">#{{ item.id }}</a></td>
                <td>{{ item.eventType }}</td>
                <td>{{ item.customerName }}</td>
                <td>{{ item.venueName }}</td>
                <td>{{ item.city }}</td>
                <td>{{ item.eventDate }}</td>
                <td>{{ item.guestCount }}</td>
                <td>{{ item.minBudget | inr }} – {{ item.maxBudget | inr }}</td>
                <td><span class="admin-badge">{{ item.status }}</span></td>
                <td>{{ format(item.createdAt) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class AdminLeadsComponent implements OnInit {
  rows: Lead[] = [];
  status = 'all';
  statuses = STATUSES;

  constructor(private marketplace: MarketplaceService) {}

  get filtered(): Lead[] {
    return this.rows.filter(item => this.status === 'all' || item.status === this.status);
  }

  ngOnInit(): void {
    this.marketplace.adminLeads().subscribe(res => this.rows = res.data || []);
  }

  format(value?: string): string {
    return value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  }
}
