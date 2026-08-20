import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Availability, BookingSummary } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

type PayType = 'BOOKING_AMOUNT' | 'FULL_PAYMENT';

@Component({
  selector: 'app-booking-prepare',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="page-narrow">
      @if (error) {
        <article class="card">
          <h1>We couldn’t continue</h1>
          <p class="error">{{ error }}</p>
          <a class="btn btn-primary" routerLink="/customer/quotes">Back to Quotes</a>
        </article>
      } @else if (step === 'checking') {
        <article class="card success-panel">
          <div class="pay-spinner"></div>
          <h1>Checking availability...</h1>
          <p class="muted">Confirming this venue is free on your event date.</p>
        </article>
      } @else if (step === 'unavailable') {
        <article class="card success-panel">
          <p class="eyebrow">Unavailable</p>
          <h1>✕ Venue Unavailable</h1>
          <p>{{ availability?.message || 'This venue is no longer available for this date.' }}</p>
          <div class="toolbar success-actions">
            <a class="btn btn-primary" routerLink="/customer/quotes">Back to Quotes</a>
            <a class="btn btn-ghost" routerLink="/venues">Explore Other Venues</a>
          </div>
        </article>
      } @else if (step === 'available' && summary) {
        <article class="card success-panel">
          <p class="eyebrow">Availability</p>
          <h1>✓ Venue Available</h1>
          <p>{{ summary.venue.name }} is available for {{ formatDate(summary.requirement.eventDate) }}.</p>
          <button class="btn btn-primary btn-lg" type="button" (click)="step = 'payment'">Continue to Payment</button>
        </article>
      } @else if (step === 'payment' && summary) {
        <p class="eyebrow">Booking payment</p>
        <h1>Secure your venue</h1>
        <article class="card booking-total">
          <p class="eyebrow">Venue booking value</p>
          <p class="booking-total__amount">{{ summary.bookingAmount | inr }}</p>
        </article>
        <div class="grid-2">
          <button class="card pay-option" type="button" [class.pay-option--on]="paymentType === 'BOOKING_AMOUNT'" (click)="paymentType = 'BOOKING_AMOUNT'">
            <p class="eyebrow">Option 1</p>
            <h3>Pay 10% Booking Amount</h3>
            <p class="price">{{ tenPercent | inr }}</p>
            <p>Secure your venue with a 10% booking payment.</p>
          </button>
          <button class="card pay-option" type="button" [class.pay-option--on]="paymentType === 'FULL_PAYMENT'" (click)="paymentType = 'FULL_PAYMENT'">
            <p class="eyebrow">Option 2</p>
            <h3>Pay Full Amount</h3>
            <p class="price">{{ summary.bookingAmount | inr }}</p>
            <p>Pay the complete venue amount through Manch.</p>
          </button>
        </div>
        @if (paymentType === 'BOOKING_AMOUNT') {
          <article class="card">
            <p>Customer pays through Manch: <strong>{{ tenPercent | inr }}</strong></p>
            <p>Remaining payable directly to venue: <strong>{{ remaining | inr }}</strong></p>
            <p>Manch commission (8% of full value): <strong>{{ commission | inr }}</strong></p>
            <p>Venue balance held by Manch: <strong>{{ heldTen | inr }}</strong></p>
          </article>
        } @else {
          <article class="card">
            <p>Total paid: <strong>{{ summary.bookingAmount | inr }}</strong></p>
            <p>Manch commission: <strong>{{ commission | inr }}</strong></p>
            <p>Venue balance held: <strong>{{ heldFull | inr }}</strong></p>
          </article>
        }
        <button class="btn btn-primary btn-lg btn-block" type="button" (click)="pay()" [disabled]="paying">
          Pay {{ (paymentType === 'BOOKING_AMOUNT' ? tenPercent : summary.bookingAmount) | inr }}
        </button>
      } @else if (step === 'processing') {
        <article class="card success-panel">
          <div class="pay-spinner"></div>
          <h1>{{ stage }}</h1>
          <p class="muted">Please wait while Manch confirms this transaction.</p>
        </article>
      }
    </section>
  `
})
export class BookingPrepareComponent implements OnInit, OnDestroy {
  summary?: BookingSummary;
  availability?: Availability;
  step: 'checking' | 'available' | 'unavailable' | 'payment' | 'processing' = 'checking';
  paymentType: PayType = 'BOOKING_AMOUNT';
  stage = 'Processing Payment...';
  error = '';
  paying = false;
  quoteId = 0;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor(private route: ActivatedRoute, private router: Router, private marketplace: MarketplaceService) {}

  get tenPercent(): number {
    return Math.round((this.summary?.bookingAmount || 0) * 0.1);
  }

  get remaining(): number {
    return (this.summary?.bookingAmount || 0) - this.tenPercent;
  }

  get commission(): number {
    return Math.round((this.summary?.bookingAmount || 0) * 0.08);
  }

  get heldTen(): number {
    return this.tenPercent - this.commission;
  }

  get heldFull(): number {
    return (this.summary?.bookingAmount || 0) - this.commission;
  }

  ngOnInit(): void {
    this.quoteId = Number(this.route.snapshot.paramMap.get('quoteId'));
    this.marketplace.bookingSummary(this.quoteId).subscribe({
      next: res => {
        this.summary = res.data;
        this.marketplace.availability(res.data.venue.id, res.data.requirement.eventDate).subscribe({
          next: avail => {
            this.availability = avail.data;
            this.step = avail.data.available ? 'available' : 'unavailable';
          },
          error: err => this.error = err.message
        });
      },
      error: err => this.error = err.message
    });
  }

  ngOnDestroy(): void {
    this.timers.forEach(clearTimeout);
  }

  pay(): void {
    if (!this.summary || this.paying) return;
    this.paying = true;
    this.step = 'processing';
    this.stage = 'Processing Payment...';
    this.timers.push(setTimeout(() => { if (this.paying) this.stage = 'Verifying Transaction...'; }, 700));
    this.timers.push(setTimeout(() => { if (this.paying) this.stage = 'Securing Your Booking...'; }, 1400));
    this.marketplace.processPayment(this.quoteId, this.paymentType).subscribe({
      next: res => {
        this.stage = 'Payment Successful ✓';
        this.paying = false;
        this.timers.push(setTimeout(() => {
          void this.router.navigate(['/customer/bookings', res.data.booking.id], { queryParams: { confirmed: '1' } });
        }, 700));
      },
      error: err => {
        this.paying = false;
        this.step = 'payment';
        this.error = err.message;
      }
    });
  }

  formatDate(value?: string): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
