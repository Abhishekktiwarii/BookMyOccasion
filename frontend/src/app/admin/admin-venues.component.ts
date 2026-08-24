import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { VenueSummary } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-venues',
  standalone: true,
  imports: [FormsModule, InrPipe, RouterLink],
  template: `
    <section class="admin-page">
      <div class="section__head">
        <h1>Venues</h1>
        <button class="btn btn-primary" type="button" (click)="startCreate()">Add venue</button>
      </div>
      <div class="toolbar">
        <input class="inline" [(ngModel)]="query" name="q" placeholder="Search venue, city or owner" />
        <select class="select-sm" [(ngModel)]="city">
          <option value="">All cities</option>
          @for (item of cities; track item) { <option [value]="item">{{ item }}</option> }
        </select>
        <select class="select-sm" [(ngModel)]="verified">
          <option value="all">All</option>
          <option value="true">Verified</option>
          <option value="false">Unverified</option>
        </select>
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
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Venue</th><th>City</th><th>Owner</th><th>Capacity</th><th>Price</th>
              <th>Rating</th><th>Reviews</th><th>Verified</th><th></th>
            </tr>
          </thead>
          <tbody>
            @for (venue of filtered; track venue.id) {
              <tr>
                <td><a [routerLink]="['/venues', venue.id]">{{ venue.name }}</a></td>
                <td>{{ venue.city }}</td>
                <td>{{ venue.ownerName || '—' }}</td>
                <td>{{ venue.minCapacity }}–{{ venue.maxCapacity }}</td>
                <td>{{ venue.minPrice | inr }} – {{ venue.maxPrice | inr }}</td>
                <td>{{ venue.rating }}</td>
                <td>{{ venue.reviewCount }}</td>
                <td>{{ venue.verified ? 'Verified' : 'Not verified' }}</td>
                <td class="toolbar">
                  <button class="btn btn-ghost" type="button" (click)="edit(venue)">Edit</button>
                  <button class="btn btn-ghost" type="button" (click)="toggleVerified(venue)">
                    {{ venue.verified ? 'Unverify' : 'Verify' }}
                  </button>
                  <button class="btn btn-ghost" type="button" (click)="remove(venue.id)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class AdminVenuesComponent implements OnInit {
  venues: VenueSummary[] = [];
  editing = false;
  editId: number | null = null;
  error = '';
  imageUrl = '';
  query = '';
  city = '';
  verified = 'all';
  form: any = this.blank();

  constructor(private marketplace: MarketplaceService, private route: ActivatedRoute) {}

  get cities(): string[] {
    return [...new Set(this.venues.map(item => item.city))].sort();
  }

  get filtered(): VenueSummary[] {
    const q = this.query.trim().toLowerCase();
    return this.venues.filter(venue => {
      const matchesQuery = !q || [venue.name, venue.city, venue.ownerName].some(v => (v || '').toLowerCase().includes(q));
      const matchesCity = !this.city || venue.city === this.city;
      const matchesVerified = this.verified === 'all' || String(venue.verified) === this.verified;
      return matchesQuery && matchesCity && matchesVerified;
    });
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      const verified = params.get('verified');
      this.verified = verified === 'true' || verified === 'false' ? verified : 'all';
    });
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
    this.error = '';
    this.marketplace.adminVenue(venue.id).subscribe({
      next: res => {
        const detail = res.data;
        this.editId = venue.id;
        this.form = {
          ...this.blank(),
          name: detail.name,
          description: detail.description || this.blank().description,
          city: detail.city,
          area: detail.area,
          address: detail.address,
          minCapacity: detail.minCapacity,
          maxCapacity: detail.maxCapacity,
          minPrice: detail.minPrice,
          maxPrice: detail.maxPrice,
          venueType: detail.venueType,
          verified: detail.verified,
          facilities: detail.facilities || [],
          imageUrls: detail.imageUrls?.length ? [...detail.imageUrls] : (detail.primaryImageUrl ? [detail.primaryImageUrl] : []),
          ownerId: detail.ownerId
        };
        this.imageUrl = this.form.imageUrls[0] || '';
        this.editing = true;
      },
      error: err => this.error = err.message || 'Unable to load this venue for editing.'
    });
  }

  save(): void {
    this.error = '';
    if (this.imageUrl) {
      const rest = (this.form.imageUrls || []).filter((url: string) => url && url !== this.imageUrl);
      this.form.imageUrls = [this.imageUrl, ...rest];
    }
    const req = this.editId
      ? this.marketplace.updateVenue(this.editId, this.form)
      : this.marketplace.createVenue(this.form);
    req.subscribe({
      next: () => { this.editing = false; this.load(); },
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

  toggleVerified(venue: VenueSummary): void {
    this.error = '';
    this.marketplace.setVenueVerified(venue.id, !venue.verified).subscribe({
      next: () => this.load(),
      error: err => this.error = err.message
    });
  }
}
