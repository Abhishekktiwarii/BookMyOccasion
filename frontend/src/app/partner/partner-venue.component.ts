import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { FACILITY_OPTIONS, VENUE_TYPES, VenueDetail, VenueSummary } from '../core/models/models';
import { VenueService } from '../core/services/venue.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-venue',
  standalone: true,
  imports: [InrPipe, FormsModule],
  template: `
    <section class="pvenue">
      <header class="pdash-hero">
        <div>
          <h1>Venue profile</h1>
          <p>Update your venue listing and details.</p>
        </div>
        <div class="pdash-hero__art" aria-hidden="true">
          <svg viewBox="0 0 220 160" role="presentation">
            <ellipse cx="160" cy="142" rx="40" ry="10" fill="#ead9b8" opacity=".45"/>
            <path d="M48 118V70l62-32 62 32v48" fill="#fff" stroke="#e4d6c0"/>
            <rect x="96" y="86" width="28" height="32" fill="#f3e7d2" stroke="#e4d6c0"/>
            <path d="M28 122c10-22 28-16 34 0 8-16 24-12 28 6-16-4-30 8-34 20-12-6-24-8-28-26z" fill="#d8c4a2" opacity=".75"/>
          </svg>
        </div>
      </header>

      @if (error) { <p class="error">{{ error }}</p> }
      @if (saved) { <p class="notice">Venue details saved.</p> }

      @if (loading) {
        <div class="pleads-board--skel" aria-busy="true" aria-label="Loading venue"></div>
      } @else if (!venues.length) {
        <div class="pvenue-card pleads-empty">
          <div class="pleads-empty__art" aria-hidden="true">
            <svg viewBox="0 0 180 130" role="presentation">
              <ellipse cx="90" cy="114" rx="46" ry="10" fill="#ead9b8" opacity=".5"/>
              <path d="M48 108V68l42-24 42 24v40" fill="#fff" stroke="#e4d6c0"/>
              <rect x="78" y="84" width="24" height="24" fill="#f3e7d2" stroke="#e4d6c0"/>
            </svg>
          </div>
          <h2>No venue listed yet</h2>
          <p>Your venue listing will appear here once it is available on Manch.</p>
        </div>
      } @else {
        @for (venue of details; track venue.id) {
          <article class="pvenue-card">
            <header class="pvenue-card__head">
              <div class="pvenue-card__media">
                @if (cover(venue)) {
                  <img [src]="cover(venue)" [alt]="venue.name" />
                } @else {
                  <div class="pvenue-card__ph" aria-hidden="true">{{ venue.name.charAt(0) }}</div>
                }
              </div>
              <div class="pvenue-card__intro">
                <div class="pvenue-card__title">
                  <h2>{{ venue.name }}</h2>
                  @if (venue.verified) {
                    <span class="pvenue-status is-ok">Verified</span>
                  } @else {
                    <span class="pvenue-status">Pending verification</span>
                  }
                </div>
                @if (venue.rating) {
                  <p class="pvenue-rating">★ {{ venue.rating }} · {{ venue.reviewCount }} reviews · {{ labelFor(venue.venueType) }}</p>
                } @else {
                  <p class="pvenue-rating">{{ labelFor(venue.venueType) }}</p>
                }
                <dl class="pvenue-stats">
                  <div>
                    <dt>Location</dt>
                    <dd>{{ venue.city }}{{ venue.area ? ', ' + venue.area : '' }}</dd>
                  </div>
                  <div>
                    <dt>Guest capacity</dt>
                    <dd>{{ venue.minCapacity }}–{{ venue.maxCapacity }} guests</dd>
                  </div>
                  <div>
                    <dt>Price range</dt>
                    <dd>{{ venue.minPrice | inr }} – {{ venue.maxPrice | inr }}</dd>
                  </div>
                </dl>
                <div class="pvenue-card__cta">
                  <button class="btn btn-primary" type="button" (click)="edit(venue.id)">Edit listing</button>
                </div>
              </div>
            </header>

            <aside class="pvenue-listing">
              <div>
                <h3>Listing status</h3>
                <p>{{ venue.verified ? 'Verified' : 'Pending' }}</p>
              </div>
            </aside>

            @if (venue.description) {
              <section class="pvenue-block">
                <h3>Venue overview</h3>
                <p>{{ venue.description }}</p>
              </section>
            }
            <section class="pvenue-grid">
              <div>
                <h3>Location</h3>
                <p>{{ venue.address }}</p>
                <p>{{ venue.area }}, {{ venue.city }}</p>
              </div>
              <div>
                <h3>Guest capacity</h3>
                <p>{{ venue.minCapacity }}–{{ venue.maxCapacity }} guests</p>
              </div>
              <div>
                <h3>Pricing</h3>
                <p>{{ venue.minPrice | inr }} – {{ venue.maxPrice | inr }}</p>
              </div>
              @if (venue.ownerName) {
                <div>
                  <h3>Contact</h3>
                  <p>{{ venue.ownerName }}</p>
                </div>
              }
            </section>
            @if (venue.packagesNotes) {
              <section class="pvenue-block">
                <h3>Packages</h3>
                <p>{{ venue.packagesNotes }}</p>
              </section>
            }
            <section class="pvenue-block">
              <h3>Facilities</h3>
              <div class="pvenue-facilities">
                @for (item of chipsFor(venue); track item) {
                  <span class="pvenue-chip" [class.is-on]="hasListed(venue, item)">{{ item }}</span>
                }
              </div>
            </section>
          </article>
        }
      }

      @if (form && editingId) {
        <form class="pvenue-form" id="venue-edit" (ngSubmit)="save()">
          <h2>Edit listing</h2>
          <p class="muted tiny">You cannot change verification, ratings, reviews or customer photos.</p>
          <div class="form-grid">
            <label>Name <input [(ngModel)]="form.name" name="name" required /></label>
            <label>Type
              <select [(ngModel)]="form.venueType" name="venueType">
                @for (type of venueTypes; track type) { <option [value]="type">{{ type }}</option> }
              </select>
            </label>
            <label>City <input [(ngModel)]="form.city" name="city" required /></label>
            <label>Area <input [(ngModel)]="form.area" name="area" required /></label>
            <label>Min capacity <input type="number" [(ngModel)]="form.minCapacity" name="minCapacity" required /></label>
            <label>Max capacity <input type="number" [(ngModel)]="form.maxCapacity" name="maxCapacity" required /></label>
            <label>Min price <input type="number" [(ngModel)]="form.minPrice" name="minPrice" required /></label>
            <label>Max price <input type="number" [(ngModel)]="form.maxPrice" name="maxPrice" required /></label>
          </div>
          <label>Address <input [(ngModel)]="form.address" name="address" required /></label>
          <label>Description <textarea [(ngModel)]="form.description" name="description" rows="4" required></textarea></label>
          <label>Packages <textarea [(ngModel)]="form.packagesNotes" name="packagesNotes" rows="2"></textarea></label>
          <p class="label">Facilities</p>
          <div class="pvenue-facilities">
            @for (item of facilityOptions; track item) {
              <label class="pvenue-chip" [class.is-on]="hasFacility(item)">
                <input type="checkbox" [checked]="hasFacility(item)" (change)="toggleFacility(item, $event)" />
                {{ item }}
              </label>
            }
          </div>
          <label>Add official photo URL
            <input [(ngModel)]="newImageUrl" name="newImageUrl" placeholder="https://…" />
          </label>
          <button class="btn btn-ghost" type="button" (click)="addImageUrl()">Add URL</button>
          <div class="photo-grid">
            @for (url of form.imageUrls; track url) {
              <img [src]="url" alt="Official photo" />
            }
          </div>
          <label>Upload official photo
            <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" (change)="onFile($event)" />
          </label>
          <div class="toolbar">
            <button class="btn btn-primary" type="submit" [disabled]="saving">{{ saving ? 'Saving…' : 'Save changes' }}</button>
            <button class="btn btn-ghost" type="button" (click)="editingId = null">Cancel</button>
          </div>
        </form>
      }
    </section>
  `
})
export class PartnerVenueComponent implements OnInit {
  venues: VenueSummary[] = [];
  details: VenueDetail[] = [];
  editingId: number | null = null;
  form: any = null;
  newImageUrl = '';
  error = '';
  saved = false;
  saving = false;
  loading = true;
  facilityOptions = FACILITY_OPTIONS;
  venueTypes = VENUE_TYPES;

  constructor(private venueService: VenueService, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.venueService.partnerVenues().subscribe({
      next: res => {
        this.venues = res.data || [];
        if (!this.venues.length) {
          this.details = [];
          this.loading = false;
          return;
        }
        forkJoin(this.venues.map(venue => this.venueService.get(venue.id).pipe(
          catchError(() => of({
            success: true,
            message: '',
            data: { ...venue, description: '', imageUrls: [], reviews: [] } as VenueDetail
          }))
        ))).subscribe(results => {
          this.details = results.map(item => item.data);
          this.loading = false;
        });
      },
      error: () => {
        this.error = 'Unable to load venue listing.';
        this.loading = false;
      }
    });
  }

  cover(venue: VenueDetail): string {
    return venue.primaryImageUrl || venue.imageUrls[0] || '';
  }

  chipsFor(venue: VenueDetail): string[] {
    const extra = (venue.facilities || []).filter(item => !this.facilityOptions.includes(item));
    return [...this.facilityOptions, ...extra];
  }

  hasListed(venue: VenueDetail, name: string): boolean {
    return (venue.facilities || []).includes(name);
  }

  edit(id: number): void {
    this.error = '';
    this.saved = false;
    this.venueService.get(id).subscribe({
      next: res => {
        const venue: VenueDetail = res.data;
        this.editingId = venue.id;
        this.form = {
          name: venue.name,
          description: venue.description,
          city: venue.city,
          area: venue.area,
          address: venue.address,
          minCapacity: venue.minCapacity,
          maxCapacity: venue.maxCapacity,
          minPrice: venue.minPrice,
          maxPrice: venue.maxPrice,
          venueType: venue.venueType,
          packagesNotes: venue.packagesNotes || '',
          facilities: [...(venue.facilities || [])],
          imageUrls: [...(venue.imageUrls || [])]
        };
        setTimeout(() => document.getElementById('venue-edit')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
      },
      error: err => this.error = err.message
    });
  }

  hasFacility(name: string): boolean {
    return !!this.form?.facilities?.includes(name);
  }

  toggleFacility(name: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (!this.form) return;
    if (checked && !this.hasFacility(name)) {
      this.form.facilities.push(name);
    } else {
      this.form.facilities = this.form.facilities.filter((item: string) => item !== name);
    }
  }

  addImageUrl(): void {
    if (!this.form || !this.newImageUrl.trim()) return;
    this.form.imageUrls.push(this.newImageUrl.trim());
    this.newImageUrl = '';
  }

  onFile(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file || !this.editingId) return;
    this.marketplace.uploadPartnerImage(this.editingId, file).subscribe({
      next: res => {
        this.form.imageUrls = res.data.imageUrls;
        this.load();
      },
      error: err => this.error = err.message
    });
  }

  save(): void {
    if (!this.editingId || !this.form) return;
    this.saving = true;
    this.error = '';
    this.marketplace.updatePartnerVenue(this.editingId, this.form).subscribe({
      next: () => {
        this.saving = false;
        this.saved = true;
        this.editingId = null;
        this.load();
      },
      error: err => {
        this.error = err.message;
        this.saving = false;
      }
    });
  }

  labelFor(type: string): string {
    return (type || '').toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  }
}
