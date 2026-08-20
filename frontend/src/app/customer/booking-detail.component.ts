import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Booking } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-booking-detail',
  standalone: true,
  imports: [RouterLink, InrPipe, FormsModule],
  template: `
    <section class="page-narrow">
      @if (error) { <p class="error">{{ error }}</p> }
      @if (booking) {
        @if (justConfirmed) {
          <article class="card success-panel">
            <p class="eyebrow">Confirmed</p>
            <h1>✓ Booking confirmed</h1>
            <p class="lead">Your venue has been successfully secured.</p>
          </article>
        }
        <article class="card">
          <p class="eyebrow">Booking {{ booking.id }}</p>
          <h1>{{ booking.venueName }}</h1>
          <dl class="success-meta">
            <div><dt>Venue</dt><dd>{{ booking.venueName }}</dd></div>
            <div><dt>Date</dt><dd>{{ formatDate(booking.bookingDate) }}</dd></div>
            <div><dt>Event</dt><dd>{{ booking.eventType }}</dd></div>
            <div><dt>Guests</dt><dd>{{ booking.guestCount || '—' }}</dd></div>
            <div><dt>Total booking value</dt><dd>{{ (booking.totalVenueValue || booking.bookingAmount) | inr }}</dd></div>
            <div><dt>Amount paid</dt><dd>{{ (booking.amountPaid || 0) | inr }}</dd></div>
            <div><dt>Balance</dt><dd>{{ (booking.balanceAmount || 0) | inr }}</dd></div>
            <div><dt>Status</dt><dd>{{ booking.status }}</dd></div>
          </dl>
          @if (booking.paymentType === 'BOOKING_AMOUNT' && (booking.balanceAmount || 0) > 0) {
            <p class="notice">{{ booking.balanceAmount | inr }} remaining payable directly to the venue.</p>
          }
        </article>
        <div class="toolbar">
          @if (booking.invoiceId) {
            <a class="btn btn-primary" [routerLink]="['/customer/invoices', booking.invoiceId]">View Invoice</a>
          }
          <a class="btn btn-ghost" [routerLink]="['/venues', booking.venueId]">View venue</a>
          <a class="btn btn-ghost" routerLink="/customer/bookings">All bookings</a>
        </div>
        @if (canReview) {
          <article class="card">
            <h2>How was your experience?</h2>
            <p class="muted">Share your experience with other customers.</p>
            <div class="star-picker">
              @for (n of [1,2,3,4,5]; track n) {
                <button type="button" class="star-btn" [class.is-on]="reviewRating >= n" (click)="reviewRating = n">★</button>
              }
            </div>
            <label>Comment
              <textarea [(ngModel)]="reviewComment" name="reviewComment" rows="3" maxlength="1000"></textarea>
            </label>
            @if (reviewError) { <p class="error">{{ reviewError }}</p> }
            @if (reviewThanks) {
              <p class="notice">Thanks! Your review helps other customers make better decisions.</p>
            } @else {
              <button class="btn btn-primary" type="button" [disabled]="reviewRating < 1 || reviewSending" (click)="submitReview()">
                {{ reviewSending ? 'Submitting…' : 'Submit Review' }}
              </button>
            }
          </article>
        }
        @if (canUploadPhoto) {
          <article class="card">
            <h2>Share a photo from your event</h2>
            <label>Caption <input [(ngModel)]="photoCaption" name="photoCaption" maxlength="200" /></label>
            <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" (change)="onPhotoFile($event)" />
            @if (photoError) { <p class="error">{{ photoError }}</p> }
            @if (photoThanks) { <p class="notice">Photo added.</p> }
            <button class="btn btn-primary" type="button" [disabled]="!photoFile || photoSending" (click)="submitPhoto()">
              {{ photoSending ? 'Uploading…' : 'Upload Photo' }}
            </button>
          </article>
        }
      }
    </section>
  `
})
export class BookingDetailComponent implements OnInit {
  booking?: Booking;
  error = '';
  justConfirmed = false;
  reviewRating = 0;
  reviewComment = '';
  reviewSending = false;
  reviewError = '';
  reviewThanks = false;
  photoFile: File | null = null;
  photoCaption = '';
  photoSending = false;
  photoError = '';
  photoThanks = false;

  constructor(private route: ActivatedRoute, private marketplace: MarketplaceService) {}

  get canReview(): boolean {
    return !!this.booking && (this.booking.status === 'EVENT_COMPLETED' || this.booking.status === 'SETTLED') && !this.booking.reviewed;
  }

  get canUploadPhoto(): boolean {
    return !!this.booking && (this.booking.status === 'EVENT_COMPLETED' || this.booking.status === 'SETTLED');
  }

  ngOnInit(): void {
    this.justConfirmed = this.route.snapshot.queryParamMap.get('confirmed') === '1';
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.marketplace.booking(id).subscribe({
      next: res => this.booking = res.data,
      error: err => this.error = err.message
    });
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  submitReview(): void {
    if (!this.booking || this.reviewRating < 1) return;
    this.reviewSending = true;
    this.reviewError = '';
    this.marketplace.createReview({
      bookingId: this.booking.id,
      rating: this.reviewRating,
      comment: this.reviewComment
    }).subscribe({
      next: () => {
        this.reviewThanks = true;
        this.reviewSending = false;
        if (this.booking) this.booking.reviewed = true;
      },
      error: err => {
        this.reviewError = err.message;
        this.reviewSending = false;
      }
    });
  }

  onPhotoFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.photoFile = input.files && input.files[0] ? input.files[0] : null;
  }

  submitPhoto(): void {
    if (!this.booking || !this.photoFile) return;
    this.photoSending = true;
    this.photoError = '';
    this.marketplace.uploadCustomerPhoto(this.booking.id, this.photoFile, this.photoCaption).subscribe({
      next: () => {
        this.photoThanks = true;
        this.photoSending = false;
        this.photoFile = null;
      },
      error: err => {
        this.photoError = err.message;
        this.photoSending = false;
      }
    });
  }
}
