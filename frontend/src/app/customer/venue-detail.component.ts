import { DecimalPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Availability, EventRequirement, ReviewableBooking, VenueDetail } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { VenueService } from '../core/services/venue.service';
import { RequirementService } from '../core/services/requirement.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { CompareStore } from '../core/services/compare.store';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-venue-detail',
  standalone: true,
  imports: [RouterLink, InrPipe, FormsModule, DecimalPipe],
  template: `
    @if (venue) {
      <section class="venue-profile">
        <div class="venue-profile__hero">
          <div>
            <p class="eyebrow">{{ venueTypeLabel(venue.venueType) }} · {{ venue.city }}, Maharashtra</p>
            <h1>{{ venue.name }}</h1>
            <div class="venue-profile__meta">
              @if (hasReviews) {
                <span class="stars" [attr.aria-label]="venue.rating + ' stars'">{{ starText(venue.rating) }}</span>
                <strong>{{ venue.rating | number:'1.1-1' }}</strong>
                <span class="muted">{{ venue.reviewCount }} {{ venue.reviewCount === 1 ? 'Review' : 'Reviews' }}</span>
              } @else {
                <span class="muted">No reviews yet</span>
              }
            </div>
            <div class="venue-profile__badges">
              @if (venue.verified) {
                <span class="badge-inline badge-inline--ok">✓ Manch Verified</span>
              }
              @if (venue.topRated) {
                <span class="badge-inline">⭐ Top Rated</span>
              }
              @if (venue.bestMatch) {
                <span class="badge-inline">🎯 Best Match</span>
              }
            </div>
            @if (venue.verified) {
              <p class="muted tiny">Venue information has been reviewed by Manch.</p>
            }
            <p class="venue-profile__facts">
              <span>{{ venue.area }}, {{ venue.city }}</span>
              <span>{{ venue.minPrice | inr }} – {{ venue.maxPrice | inr }}</span>
              <span>{{ venue.minCapacity }}–{{ venue.maxCapacity }} Guests</span>
            </p>
          </div>
          <aside class="card quote-cta venue-profile__cta">
            <p class="muted">Capacity</p>
            <p><strong>{{ venue.minCapacity }}–{{ venue.maxCapacity }} guests</strong></p>
            <p class="muted">Price range</p>
            <p class="price">{{ venue.minPrice | inr }} – {{ venue.maxPrice | inr }}</p>
            <p class="muted">{{ venue.address }}</p>
            @if (error) { <p class="error">{{ error }}</p> }
            <button class="btn btn-primary btn-block btn-lg" type="button" (click)="requestQuote()" [disabled]="sending">
              {{ sending ? 'Sending request…' : 'Request Quote' }}
            </button>
            @if (venue.bookableQuoteId) {
              <a class="btn btn-ghost btn-block" [routerLink]="['/customer/booking', venue.bookableQuoteId]">Book Now</a>
            }
            <p class="muted tiny quote-cta__hint">We’ll share your event brief with this venue and up to 5 other strong matches.</p>
            <button class="btn btn-ghost btn-block" type="button" (click)="toggleCompare()">{{ compared ? 'Remove from compare' : 'Compare' }}</button>
            <a class="btn btn-ghost btn-block" routerLink="/compare">Open compare</a>
          </aside>
        </div>

        <section class="venue-gallery card">
          <div class="section__head">
            <h2>Photo gallery</h2>
            <div class="toolbar">
              <button class="btn btn-ghost" type="button" [class.pay-option--on]="galleryTab === 'official'" (click)="galleryTab = 'official'">Official Photos</button>
              <button class="btn btn-ghost" type="button" [class.pay-option--on]="galleryTab === 'customer'" (click)="galleryTab = 'customer'">Customer Photos</button>
            </div>
          </div>
          @if (galleryTab === 'official') {
            @if (officialPhotos.length) {
              <div class="gallery venue-gallery__grid">
                <button class="venue-gallery__hero" type="button" (click)="openLightbox(officialPhotos[0])">
                  <img [src]="officialPhotos[0]" [alt]="venue.name" />
                </button>
                <div class="venue-gallery__thumbs">
                  @for (image of officialPhotos.slice(1); track image) {
                    <button type="button" (click)="openLightbox(image)">
                      <img [src]="image" [alt]="venue.name" />
                    </button>
                  }
                </div>
              </div>
            } @else {
              <p class="muted">Official photos will appear here.</p>
            }
          } @else {
            @if (customerPhotos.length) {
              <div class="photo-grid">
                @for (photo of customerPhotos; track photo.id) {
                  <figure class="photo-card">
                    <button type="button" (click)="openLightbox(photo.imageUrl)">
                      <img [src]="photo.imageUrl" [alt]="photo.caption || 'Customer photo'" />
                    </button>
                    @if (photo.caption) { <figcaption>{{ photo.caption }}</figcaption> }
                    <p class="muted tiny">Uploaded by {{ photo.customerName }} @if (photo.verifiedBooking) { · Verified Booking }</p>
                  </figure>
                }
              </div>
            } @else {
              <p class="muted">No customer photos yet. Photos from completed Manch bookings will appear here.</p>
            }
          }
        </section>

        <div class="detail__grid">
          <div>
            <section class="venue-block">
              <h2>About</h2>
              <p>{{ venue.description }}</p>
              <dl class="success-meta">
                <div><dt>Venue type</dt><dd>{{ venueTypeLabel(venue.venueType) }}</dd></div>
                <div><dt>Location</dt><dd>{{ venue.area }}, {{ venue.city }}</dd></div>
                <div><dt>Capacity</dt><dd>{{ venue.minCapacity }}–{{ venue.maxCapacity }} guests</dd></div>
                <div><dt>Price range</dt><dd>{{ venue.minPrice | inr }} – {{ venue.maxPrice | inr }}</dd></div>
              </dl>
            </section>

            <section class="venue-block">
              <h2>Facilities</h2>
              <div class="facility-list">
                @for (item of venue.facilities; track item) {
                  <span class="chip">✓ {{ item }}</span>
                }
              </div>
              @if (!venue.facilities.length) {
                <p class="muted">Facilities will be listed by the venue partner.</p>
              }
            </section>

            <section class="venue-block">
              <h2>Packages</h2>
              <p>{{ venue.packagesNotes || 'Custom packages shared with quote.' }}</p>
            </section>

            <section class="venue-block">
              <h2>Availability</h2>
              @if (availabilityLoading) {
                <p>Checking availability…</p>
              } @else if (availability) {
                <p class="muted">Availability for {{ formatDate(availability.eventDate) }}</p>
                @if (availability.available) {
                  <p class="notice">✓ Available</p>
                } @else {
                  <p class="error">✕ Already Booked</p>
                }
              } @else {
                <p class="muted">Select an event date to check availability.</p>
              }
            </section>

            @if (venue.matchPercent) {
              <section class="venue-block">
                <h2>Why this venue</h2>
                <p class="price">{{ venue.matchPercent }}% Match for Your Event</p>
                <p>{{ venue.matchingSummary }}</p>
              </section>
            }

            <section class="venue-block" id="reviews">
              <h2>Reviews</h2>
              @if (hasReviews) {
                <p class="venue-profile__meta">
                  <span class="stars">{{ starText(venue.rating) }}</span>
                  <strong>{{ venue.rating | number:'1.1-1' }}</strong>
                  <span class="muted">{{ venue.reviewCount }} {{ venue.reviewCount === 1 ? 'Review' : 'Reviews' }}</span>
                </p>
              } @else {
                <p class="muted">No reviews yet</p>
              }
              @for (review of venue.reviews; track review.id) {
                <article class="review">
                  <p class="stars">{{ starText(review.rating) }}</p>
                  @if (review.comment) { <p>“{{ review.comment }}”</p> }
                  <p><strong>{{ review.customerName }}</strong>
                    @if (review.verifiedBooking) { <span class="badge-inline badge-inline--ok">Verified Booking</span> }
                  </p>
                  <p class="muted tiny">{{ relativeDate(review.createdAt) }}</p>
                </article>
              }
            </section>

            @if (pendingReview) {
              <section class="card venue-block">
                <h2>How was your experience?</h2>
                <p class="muted">Share your experience with other customers.</p>
                <div class="star-picker">
                  @for (n of [1,2,3,4,5]; track n) {
                    <button type="button" class="star-btn" [class.is-on]="reviewRating >= n" (click)="reviewRating = n">★</button>
                  }
                </div>
                <label>Comment
                  <textarea [(ngModel)]="reviewComment" name="reviewComment" rows="3" maxlength="1000" placeholder="Beautiful venue and very helpful staff."></textarea>
                </label>
                @if (reviewError) { <p class="error">{{ reviewError }}</p> }
                @if (reviewThanks) {
                  <p class="notice">Thanks! Your review helps other customers make better decisions.</p>
                } @else {
                  <button class="btn btn-primary" type="button" [disabled]="reviewRating < 1 || reviewSending" (click)="submitReview()">
                    {{ reviewSending ? 'Submitting…' : 'Submit Review' }}
                  </button>
                }
              </section>
            }

            @if (pendingPhoto) {
              <section class="card venue-block">
                <h2>Share a customer photo</h2>
                <p class="muted">Photos from your completed booking appear under Real Customer Photos.</p>
                <label>Caption
                  <input [(ngModel)]="photoCaption" name="photoCaption" maxlength="200" placeholder="Wedding setup at {{ venue.name }}" />
                </label>
                <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" (change)="onPhotoFile($event)" />
                @if (photoError) { <p class="error">{{ photoError }}</p> }
                @if (photoThanks) { <p class="notice">Photo added. Thank you.</p> }
                <button class="btn btn-primary" type="button" [disabled]="!photoFile || photoSending" (click)="submitPhoto()">
                  {{ photoSending ? 'Uploading…' : 'Upload Photo' }}
                </button>
              </section>
            }

            <section class="venue-block">
              <h2>Real customer photos</h2>
              <p class="muted">Photos from actual Manch bookings</p>
              @if (customerPhotos.length) {
                <div class="photo-grid">
                  @for (photo of customerPhotos; track photo.id) {
                    <figure class="photo-card">
                      <button type="button" (click)="openLightbox(photo.imageUrl)">
                        <img [src]="photo.imageUrl" [alt]="photo.caption || 'Customer photo'" />
                      </button>
                      @if (photo.caption) { <figcaption>{{ photo.caption }}</figcaption> }
                      <p class="muted tiny">Uploaded by {{ photo.customerName }}
                        @if (photo.eventDate) { · {{ formatDate(photo.eventDate) }} }
                        @if (photo.verifiedBooking) { · Verified Booking }
                      </p>
                    </figure>
                  }
                </div>
              } @else {
                <p class="muted">No customer photos yet.</p>
              }
            </section>
          </div>
          <div class="venue-profile__side"></div>
        </div>
      </section>

      <div class="venue-sticky-cta">
        <button class="btn btn-primary btn-block" type="button" (click)="requestQuote()" [disabled]="sending">Request Quote</button>
        @if (venue.bookableQuoteId) {
          <a class="btn btn-ghost btn-block" [routerLink]="['/customer/booking', venue.bookableQuoteId]">Book Now</a>
        }
      </div>
    }

    @if (lightbox) {
      <div class="lightbox" (click)="lightbox = null">
        <img [src]="lightbox" alt="Venue photo" />
      </div>
    }
  `
})
export class VenueDetailComponent implements OnInit {
  venue?: VenueDetail;
  compared = false;
  sending = false;
  error = '';
  galleryTab: 'official' | 'customer' = 'official';
  lightbox: string | null = null;
  requirementId: number | null = null;
  requirement?: EventRequirement;
  availability?: Availability;
  availabilityLoading = false;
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

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService,
    private venues: VenueService,
    private requirements: RequirementService,
    private marketplace: MarketplaceService,
    private compare: CompareStore
  ) {}

  get officialPhotos(): string[] {
    return this.venue?.imageUrls || [];
  }

  get customerPhotos() {
    return this.venue?.customerPhotos || [];
  }

  get hasReviews(): boolean {
    return !!(this.venue && this.venue.reviews && this.venue.reviews.length > 0);
  }

  get pendingReview(): ReviewableBooking | undefined {
    return (this.venue?.reviewableBookings || []).find(item => !item.reviewed);
  }

  get pendingPhoto(): ReviewableBooking | undefined {
    return (this.venue?.reviewableBookings || []).find(item => item.photoCount < 8);
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const queryReq = Number(this.route.snapshot.queryParamMap.get('requirementId'));
    this.requirementId = queryReq || this.requirements.rememberedId();
    this.venues.get(id, this.requirementId).subscribe(res => {
      this.venue = res.data;
      this.compared = this.compare.has(id);
    });
    if (this.requirementId && this.auth.isAuthenticated()) {
      this.requirements.get(this.requirementId).subscribe({
        next: res => {
          this.requirement = res.data;
          this.checkAvailability();
        },
        error: () => undefined
      });
    }
  }

  checkAvailability(): void {
    if (!this.venue || !this.requirement?.eventDate) {
      return;
    }
    this.availabilityLoading = true;
    this.marketplace.availability(this.venue.id, this.requirement.eventDate).subscribe({
      next: res => {
        this.availability = res.data;
        this.availabilityLoading = false;
      },
      error: () => {
        this.availabilityLoading = false;
      }
    });
  }

  toggleCompare(): void {
    if (!this.venue) return;
    this.compare.toggle(this.venue.id);
    this.compared = this.compare.has(this.venue.id);
  }

  requestQuote(): void {
    if (!this.venue) return;
    const user = this.auth.user();
    if (!user || user.role !== 'CUSTOMER') {
      void this.router.navigate(['/login'], { queryParams: { role: 'CUSTOMER', redirect: `/venues/${this.venue.id}` } });
      return;
    }
    const requirementId = this.requirementId || this.requirements.rememberedId();
    if (!requirementId) {
      void this.router.navigate(['/find-venue']);
      return;
    }
    this.sending = true;
    this.error = '';
    this.marketplace.requestLead({
      customerId: user.id,
      eventRequirementId: requirementId,
      preferredVenueId: this.venue.id
    }).subscribe({
      next: res => {
        sessionStorage.setItem('manch.requestSent', JSON.stringify(res.data));
        void this.router.navigate(['/customer/request-sent', res.data.requirementId]);
      },
      error: err => {
        this.error = err.message || 'Could not send your request.';
        this.sending = false;
      }
    });
  }

  submitReview(): void {
    const booking = this.pendingReview;
    if (!booking || this.reviewRating < 1) {
      return;
    }
    this.reviewSending = true;
    this.reviewError = '';
    this.marketplace.createReview({
      bookingId: booking.bookingId,
      rating: this.reviewRating,
      comment: this.reviewComment
    }).subscribe({
      next: () => {
        this.reviewThanks = true;
        this.reviewSending = false;
        this.reload();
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
    const booking = this.pendingPhoto;
    if (!booking || !this.photoFile) {
      return;
    }
    this.photoSending = true;
    this.photoError = '';
    this.marketplace.uploadCustomerPhoto(booking.bookingId, this.photoFile, this.photoCaption).subscribe({
      next: () => {
        this.photoThanks = true;
        this.photoSending = false;
        this.photoFile = null;
        this.reload();
      },
      error: err => {
        this.photoError = err.message;
        this.photoSending = false;
      }
    });
  }

  openLightbox(url: string): void {
    this.lightbox = url;
  }

  venueTypeLabel(type: string): string {
    return (type || '').split('_').join(' ').toLowerCase().replace(/\b\w/g, ch => ch.toUpperCase());
  }

  starText(value?: number | null): string {
    const n = Math.round(value || 0);
    return '★'.repeat(Math.max(0, Math.min(5, n))) + '☆'.repeat(Math.max(0, 5 - n));
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  relativeDate(value: string): string {
    const then = new Date(value).getTime();
    const days = Math.round((Date.now() - then) / 86400000);
    if (days < 1) return 'Today';
    if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
    const months = Math.round(days / 30);
    if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`;
    const years = Math.round(months / 12);
    return `${years} year${years === 1 ? '' : 's'} ago`;
  }

  private reload(): void {
    if (!this.venue) return;
    this.venues.get(this.venue.id, this.requirementId).subscribe(res => this.venue = res.data);
  }
}
