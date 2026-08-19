import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VenueSummary } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-venues',
  standalone: true,
  imports: [FormsModule, InrPipe],
  template: `
    <section class="section">
      <div class="section__head">
        <h1>Venues</h1>
        <button class="btn btn-primary" type="button" (click)="startCreate()">Add venue</button>
      </div>
      @if (error) { <p class="error">{{ error }}</p> }
      @if (editing) {
        <form class="card form" (ngSubmit)="save()">
          <div class="form-grid">
            <label>Name <input [(ngModel)]="form.name" name="name" required /></label>
            <label>City <input [(ngModel)]="form.city" name="city" required /></label>
            <label>Area <input [(ngModel)]="form.area" name="area" required /></label>
            <label>Type
              <select [(ngModel)]="form.venueType" name="venueType">
                <option>BANQUET_HALL</option><option>LAWN</option><option>HOTEL</option>
                <option>RESORT</option><option>FARMHOUSE</option><option>GARDEN</option>
                <option>PALACE</option><option>CONVENTION_CENTRE</option>
              </select>
            </label>
            <label>Min capacity <input type="number" [(ngModel)]="form.minCapacity" name="minCapacity" /></label>
            <label>Max capacity <input type="number" [(ngModel)]="form.maxCapacity" name="maxCapacity" /></label>
            <label>Min price <input type="number" [(ngModel)]="form.minPrice" name="minPrice" /></label>
            <label>Max price <input type="number" [(ngModel)]="form.maxPrice" name="maxPrice" /></label>
          </div>
          <label>Address <input [(ngModel)]="form.address" name="address" required /></label>
          <label>Description <textarea [(ngModel)]="form.description" name="description" rows="3"></textarea></label>
          <label>Primary image URL <input [(ngModel)]="imageUrl" name="imageUrl" /></label>
          <label class="chip"><input type="checkbox" [(ngModel)]="form.verified" name="verified" /> Verified</label>
          <div class="toolbar">
            <button class="btn btn-primary" type="submit">Save</button>
            <button class="btn btn-ghost" type="button" (click)="editing = false">Cancel</button>
          </div>
        </form>
      }
      @for (venue of venues; track venue.id) {
        <article class="card row-card">
          <div>
            <strong>{{ venue.name }}</strong>
            <p class="muted">{{ venue.city }} · {{ venue.minCapacity }}–{{ venue.maxCapacity }} · {{ venue.minPrice | inr }}</p>
          </div>
          <div class="toolbar">
            <button class="btn btn-ghost" type="button" (click)="edit(venue)">Edit</button>
            <button class="btn btn-ghost" type="button" (click)="remove(venue.id)">Delete</button>
          </div>
        </article>
      }
    </section>
  `
})
export class AdminVenuesComponent implements OnInit {
  venues: VenueSummary[] = [];
  editing = false;
  editId: number | null = null;
  error = '';
  imageUrl = '';
  form: any = this.blank();

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.marketplace.adminVenues().subscribe(res => this.venues = res.data || []);
  }

  blank() {
    return {
      name: '',
      description: 'Added from admin console.',
      city: 'Pune',
      area: '',
      address: '',
      minCapacity: 100,
      maxCapacity: 400,
      minPrice: 200000,
      maxPrice: 600000,
      venueType: 'BANQUET_HALL',
      verified: true,
      facilities: ['Parking', 'Catering', 'AC'],
      imageUrls: [] as string[]
    };
  }

  startCreate(): void {
    this.editId = null;
    this.form = this.blank();
    this.imageUrl = '';
    this.editing = true;
  }

  edit(venue: VenueSummary): void {
    this.editId = venue.id;
    this.form = {
      ...this.blank(),
      name: venue.name,
      city: venue.city,
      area: venue.area,
      address: venue.address,
      minCapacity: venue.minCapacity,
      maxCapacity: venue.maxCapacity,
      minPrice: venue.minPrice,
      maxPrice: venue.maxPrice,
      venueType: venue.venueType,
      verified: venue.verified,
      facilities: venue.facilities,
      imageUrls: venue.primaryImageUrl ? [venue.primaryImageUrl] : []
    };
    this.imageUrl = venue.primaryImageUrl;
    this.editing = true;
  }

  save(): void {
    this.error = '';
    if (this.imageUrl) {
      this.form.imageUrls = [this.imageUrl];
    }
    const req = this.editId
      ? this.marketplace.updateVenue(this.editId, this.form)
      : this.marketplace.createVenue(this.form);
    req.subscribe({
      next: () => {
        this.editing = false;
        this.load();
      },
      error: err => this.error = err.message
    });
  }

  remove(id: number): void {
    if (!confirm('Delete this venue?')) return;
    this.marketplace.deleteVenue(id).subscribe({
      next: () => this.load(),
      error: err => this.error = err.message
    });
  }
}
