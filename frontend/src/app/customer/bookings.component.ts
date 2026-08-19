import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Booking } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="section">
      <h1>My bookings</h1>
      @for (booking of bookings; track booking.id) {
        <article class="card row-card">
          <div>
            <strong>{{ booking.venueName }}</strong>
            <p class="muted">{{ booking.bookingDate }} · {{ booking.bookingAmount | inr }} · {{ booking.status }}</p>
          </div>
          <a class="btn btn-ghost" [routerLink]="['/booking', booking.id]">Details</a>
        </article>
      }
      @if (!bookings.length) { <p class="muted">No bookings yet.</p> }
    </section>
  `
})
export class BookingsComponent implements OnInit {
  bookings: Booking[] = [];

  constructor(private marketplace: MarketplaceService, private auth: AuthService) {}

  ngOnInit(): void {
    const user = this.auth.user();
    if (!user) return;
    this.marketplace.customerBookings(user.id).subscribe(res => this.bookings = res.data || []);
  }
}
