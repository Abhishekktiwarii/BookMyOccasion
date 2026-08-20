import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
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
      <p class="eyebrow">Customer</p>
      <h1>My bookings</h1>
      <h2>Upcoming</h2>
      @for (booking of upcoming; track booking.id) {
        <a class="card row-card" [routerLink]="['/customer/bookings', booking.id]">
          <div>
            <strong>{{ booking.venueName }}</strong>
            <p class="muted">{{ booking.eventType }} · {{ formatDate(booking.bookingDate) }} · {{ booking.bookingAmount | inr }}</p>
            <p class="enquiry-status">{{ booking.status }}</p>
          </div>
        </a>
      }
      @if (!upcoming.length) { <p class="muted">No upcoming bookings.</p> }

      <h2>Completed</h2>
      @for (booking of completed; track booking.id) {
        <a class="card row-card" [routerLink]="['/customer/bookings', booking.id]">
          <div>
            <strong>{{ booking.venueName }}</strong>
            <p class="muted">{{ formatDate(booking.bookingDate) }} · {{ booking.bookingAmount | inr }} · {{ booking.status }}</p>
          </div>
        </a>
      }
      @if (!completed.length) { <p class="muted">No completed bookings yet.</p> }

      <h2>Cancelled</h2>
      @for (booking of cancelled; track booking.id) {
        <a class="card row-card" [routerLink]="['/customer/bookings', booking.id]">
          <div>
            <strong>{{ booking.venueName }}</strong>
            <p class="muted">{{ formatDate(booking.bookingDate) }} · {{ booking.status }}</p>
          </div>
        </a>
      }
      @if (!cancelled.length) { <p class="muted">No cancelled bookings.</p> }
    </section>
  `
})
export class BookingsComponent implements OnInit {
  upcoming: Booking[] = [];
  completed: Booking[] = [];
  cancelled: Booking[] = [];

  constructor(private marketplace: MarketplaceService, private auth: AuthService) {}

  ngOnInit(): void {
    const user = this.auth.user();
    if (!user) return;
    this.marketplace.customerBookings(user.id).subscribe(res => {
      const all = res.data || [];
      this.cancelled = all.filter(item => item.status === 'CANCELLED');
      this.completed = all.filter(item => item.status === 'EVENT_COMPLETED' || item.status === 'SETTLED' || item.status === 'SETTLEMENT_PENDING');
      this.upcoming = all.filter(item => !this.cancelled.includes(item) && !this.completed.includes(item));
    });
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}
