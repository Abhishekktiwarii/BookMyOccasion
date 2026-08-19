import { Component, OnInit } from '@angular/core';
import { Booking } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-bookings',
  standalone: true,
  imports: [InrPipe],
  template: `
    <section class="section">
      <h1>Bookings</h1>
      @for (booking of bookings; track booking.id) {
        <article class="card row-card">
          <div>
            <strong>{{ booking.customerName }} · {{ booking.venueName }}</strong>
            <p class="muted">{{ booking.bookingDate }} · {{ booking.bookingAmount | inr }} · {{ booking.status }}</p>
          </div>
        </article>
      }
      @if (!bookings.length) { <p class="muted">No bookings yet.</p> }
    </section>
  `
})
export class PartnerBookingsComponent implements OnInit {
  bookings: Booking[] = [];

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.marketplace.partnerBookings().subscribe(res => this.bookings = res.data || []);
  }
}
