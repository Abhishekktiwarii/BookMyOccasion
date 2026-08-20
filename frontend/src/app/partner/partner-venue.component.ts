import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FACILITY_OPTIONS, VENUE_TYPES, VenueDetail, VenueSummary } from '../core/models/models';
import { VenueService } from '../core/services/venue.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-venue',
  standalone: true,
  imports: [InrPipe, FormsModule],
  template: `
    <section class="section">
      <h1>Venue profile</h1>
      <p class="lead">Update your listing. Verification and customer reviews are managed by Manch.</p>
      @if (error) { <p class="error">{{ error }}</p> }
      @if (saved) { <p class="notice">Venue details saved.</p> }
      @for (venue of venues; track venue.id) {
        <article class="card">
          <h3>{{ venue.name }} @if (venue.verified) { <span class="badge-inline badge-inline--ok">✓ Manch Verified</span> }</h3>
          <p>{{ venue.address }}</p>
          <p>{{ venue.minCapacity }}–{{ venue.maxCapacity }} guests · {{ venue.minPrice | inr }}–{{ venue.maxPrice | inr }}</p>
          <div class="chips">
            @for (item of venue.facilities; track item) { <span class="chip">{{ item }}</span> }
          </div>
          <div class="toolbar">
            <button class="btn btn-primary" type="button" (click)="edit(venue.id)">Edit listing</button>
          </div>
        </article>
      }
      @if (form && editingId) {
        <form class="card form" (ngSubmit)="save()">
          <h2>Edit venue</h2>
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
          <div class="chips">
            @for (item of facilityOptions; track item) {
              <label class="chip"><input type="checkbox" [checked]="hasFacility(item)" (change)="toggleFacility(item, $event)" /> {{ item }}</label>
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
  editingId: number | null = null;
  form: any = null;
  newImageUrl = '';
  error = '';
  saved = false;
  saving = false;
  facilityOptions = FACILITY_OPTIONS;
  venueTypes = VENUE_TYPES;

  constructor(private venueService: VenueService, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.venueService.partnerVenues().subscribe(res => this.venues = res.data || []);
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
}
