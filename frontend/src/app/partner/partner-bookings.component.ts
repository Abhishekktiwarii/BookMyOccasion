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
      <p class="eyebrow">Venue partner</p>
      <h1>Bookings</h1>
      @if (error) { <p class="error">{{ error }}</p> }
      @if (notice) { <p class="notice">{{ notice }}</p> }
      @for (booking of bookings; track booking.id) {
        <article class="card">
          <strong>{{ booking.customerName }} · {{ booking.venueName }}</strong>
          <p class="muted">{{ booking.eventType }} · {{ booking.bookingDate }} · {{ booking.bookingAmount | inr }}</p>
          <p class="enquiry-status">{{ booking.status }}</p>
          @if (booking.status === 'CONFIRMED') {
            <button class="btn btn-primary" type="button" (click)="complete(booking)" [disabled]="saving === booking.id">
              Mark Event Completed
            </button>
          }
        </article>
      }
      @if (!bookings.length) { <p class="muted">No bookings yet.</p> }
    </section>
  `
})
export class PartnerBookingsComponent implements OnInit {
  bookings: Booking[] = [];
  error = '';
  notice = '';
  saving: number | null = null;

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.marketplace.partnerBookings().subscribe(res => this.bookings = res.data || []);
  }

  complete(booking: Booking): void {
    this.saving = booking.id;
    this.error = '';
    this.marketplace.completeBooking(booking.id).subscribe({
      next: res => {
        this.notice = 'Event marked completed. Held balance is now available.';
        this.saving = null;
        this.bookings = this.bookings.map(item => item.id === res.data.id ? res.data : item);
      },
      error: err => {
        this.error = err.message;
        this.saving = null;
      }
    });
  }
}
