import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminCustomerDetail } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-customer-detail',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="admin-page">
      <a routerLink="/admin/customers">← Customers</a>
      @if (error) { <p class="error">{{ error }}</p> }
      @if (detail) {
        <h1>{{ detail.customer.name }}</h1>
        <p class="muted">{{ detail.customer.email }} · {{ detail.customer.phone }}</p>
        <p>{{ detail.customer.requirementCount }} requirements · {{ detail.customer.quoteCount }} quotes · {{ detail.customer.bookingCount }} bookings · {{ detail.customer.totalBookingValue | inr }}</p>
        <h2>Event requirements</h2>
        @for (item of detail.requirements; track item.id) {
          <article class="card"><strong>{{ item.eventType }}</strong><p class="muted">{{ item.city }} · {{ item.eventDate }} · {{ item.guestCount }} guests</p></article>
        }
        <h2>Quotes</h2>
        @for (item of detail.quotes; track item.id) {
          <article class="card"><a [routerLink]="['/admin/quotes', item.id]">{{ item.venueName }}</a><p class="muted">{{ item.totalAmount | inr }} · {{ item.status }}</p></article>
        }
        <h2>Bookings</h2>
        @for (item of detail.bookings; track item.id) {
          <article class="card"><a [routerLink]="['/admin/bookings', item.id]">{{ item.venueName }}</a><p class="muted">{{ (item.totalVenueValue || item.bookingAmount) | inr }} · {{ item.status }}</p></article>
        }
      }
    </section>
  `
})
export class AdminCustomerDetailComponent implements OnInit {
  detail?: AdminCustomerDetail;
  error = '';

  constructor(private route: ActivatedRoute, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.marketplace.adminCustomer(id).subscribe({
      next: res => this.detail = res.data,
      error: err => this.error = err.message
    });
  }
}
