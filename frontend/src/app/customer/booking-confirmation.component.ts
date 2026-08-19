import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Booking } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-booking-confirmation',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    @if (booking) {
      <section class="page-narrow center">
        <p class="eyebrow">Confirmed</p>
        <h1>Booking confirmed</h1>
        <article class="card">
          <p><strong>{{ booking.venueName }}</strong> · {{ booking.venueCity }}</p>
          <p>Event date: {{ booking.bookingDate }}</p>
          <p>Amount: <strong>{{ booking.bookingAmount | inr }}</strong></p>
          <p>BookMyOccasion commission (7%): <strong>{{ booking.platformCommission | inr }}</strong></p>
          <p class="muted">No payment gateway in this MVP — this booking demonstrates the marketplace revenue model.</p>
        </article>
        <a routerLink="/bookings" class="btn btn-primary">View my bookings</a>
      </section>
    }
  `
})
export class BookingConfirmationComponent implements OnInit {
  booking?: Booking;

  constructor(private route: ActivatedRoute, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.marketplace.booking(id).subscribe(res => this.booking = res.data);
  }
}
