import { Component, OnInit } from '@angular/core';
import { Lead, Quote, Booking, User } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-tables',
  standalone: true,
  imports: [InrPipe],
  template: `
    <section class="section">
      <h1>{{ title }}</h1>
      @switch (mode) {
        @case ('customers') {
          @for (item of customers; track item.id) {
            <article class="card row-card"><div><strong>{{ item.name }}</strong><p class="muted">{{ item.email }} · {{ item.phone }}</p></div></article>
          }
        }
        @case ('leads') {
          @for (item of leads; track item.id) {
            <article class="card row-card"><div><strong>{{ item.customerName }} → {{ item.venueName }}</strong><p class="muted">{{ item.eventType }} · {{ item.status }}</p></div></article>
          }
        }
        @case ('quotes') {
          @for (item of quotes; track item.id) {
            <article class="card row-card"><div><strong>{{ item.venueName }}</strong><p class="muted">{{ item.totalAmount | inr }} · {{ item.status }}</p></div></article>
          }
        }
        @case ('bookings') {
          @for (item of bookings; track item.id) {
            <article class="card row-card"><div><strong>{{ item.venueName }}</strong><p class="muted">{{ item.bookingAmount | inr }} · commission {{ item.platformCommission | inr }}</p></div></article>
          }
        }
      }
    </section>
  `
})
export class AdminTablesComponent implements OnInit {
  mode: 'customers' | 'leads' | 'quotes' | 'bookings' = 'leads';
  title = 'Leads';
  customers: User[] = [];
  leads: Lead[] = [];
  quotes: Quote[] = [];
  bookings: Booking[] = [];

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    const path = window.location.pathname;
    if (path.includes('customers')) {
      this.mode = 'customers';
      this.title = 'Customers';
      this.marketplace.adminCustomers().subscribe(res => this.customers = res.data || []);
    } else if (path.includes('quotes')) {
      this.mode = 'quotes';
      this.title = 'Quotes';
      this.marketplace.adminQuotes().subscribe(res => this.quotes = res.data || []);
    } else if (path.includes('bookings')) {
      this.mode = 'bookings';
      this.title = 'Bookings';
      this.marketplace.adminBookings().subscribe(res => this.bookings = res.data || []);
    } else {
      this.marketplace.adminLeads().subscribe(res => this.leads = res.data || []);
    }
  }
}
