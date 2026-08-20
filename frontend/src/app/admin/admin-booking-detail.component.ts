import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Booking } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-booking-detail',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="admin-page">
      <a routerLink="/admin/bookings">← Bookings</a>
      @if (error) { <p class="error">{{ error }}</p> }
      @if (booking) {
        <p class="eyebrow">BOOKING #{{ booking.invoiceNumber || booking.id }}</p>
        <h1>{{ booking.venueName }}</h1>
        <dl class="success-meta">
          <div><dt>Venue</dt><dd>{{ booking.venueName }}</dd></div>
          <div><dt>Customer</dt><dd>{{ booking.customerName }}</dd></div>
          <div><dt>Event</dt><dd>{{ booking.eventType }}</dd></div>
          <div><dt>Date</dt><dd>{{ booking.bookingDate }}</dd></div>
        </dl>
        <article class="card admin-finance-card">
          <h2>Financial breakdown</h2>
          <dl class="success-meta">
            <div><dt>Venue booking value</dt><dd>{{ venueValue() | inr }}</dd></div>
            <div><dt>Customer paid through Manch</dt><dd>{{ booking.amountPaid | inr }}</dd></div>
            <div><dt>Manch commission</dt><dd>{{ (booking.manchCommission ?? booking.platformCommission) | inr }}</dd></div>
            <div><dt>Venue held balance</dt><dd>{{ booking.venueHeldAmount | inr }}</dd></div>
            <div><dt>Remaining direct payment</dt><dd>{{ remaining() | inr }}</dd></div>
          </dl>
        </article>
        <dl class="success-meta">
          <div><dt>Payment type</dt><dd>{{ booking.paymentTypeLabel || booking.paymentType }}</dd></div>
          <div><dt>Booking status</dt><dd>{{ booking.status }}</dd></div>
          <div><dt>Settlement status</dt><dd>{{ booking.settlementStatus || 'PENDING' }}</dd></div>
        </dl>
      }
    </section>
  `
})
export class AdminBookingDetailComponent implements OnInit {
  booking?: Booking;
  error = '';

  constructor(private route: ActivatedRoute, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.marketplace.adminBooking(id).subscribe({
      next: res => this.booking = res.data,
      error: err => this.error = err.message
    });
  }

  venueValue(): number {
    return this.booking?.totalVenueValue ?? this.booking?.bookingAmount ?? 0;
  }

  remaining(): number {
    if (!this.booking) return 0;
    if (this.booking.remainingDirectPayment != null) return this.booking.remainingDirectPayment;
    return this.venueValue() - (this.booking.amountPaid || 0);
  }
}
