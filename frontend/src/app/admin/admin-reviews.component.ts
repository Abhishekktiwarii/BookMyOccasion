import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Review } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';

@Component({
  selector: 'app-admin-reviews',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="admin-page">
      <h1>Reviews</h1>
      @if (error) { <p class="error">{{ error }}</p> }
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Venue</th><th>Customer</th><th>Rating</th><th>Comment</th>
              <th>Verified booking</th><th>Date</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            @for (item of rows; track item.id) {
              <tr>
                <td><a [routerLink]="['/admin/reviews', item.id]">{{ item.venueName }}</a></td>
                <td>{{ item.customerName }}</td>
                <td>{{ item.rating }}</td>
                <td>{{ item.comment || '—' }}</td>
                <td>{{ item.verifiedBooking ? 'Yes' : 'No' }}</td>
                <td>{{ format(item.createdAt) }}</td>
                <td>{{ item.hidden ? 'Hidden' : 'Visible' }}</td>
                <td>
                  <button class="btn btn-ghost" type="button" (click)="toggle(item)">
                    {{ item.hidden ? 'Restore' : 'Hide' }}
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class AdminReviewsComponent implements OnInit {
  rows: Review[] = [];
  error = '';

  constructor(private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.marketplace.adminReviews().subscribe(res => this.rows = res.data || []);
  }

  toggle(review: Review): void {
    this.error = '';
    this.marketplace.hideReview(review.id, !review.hidden).subscribe({
      next: () => this.load(),
      error: err => this.error = err.message
    });
  }

  format(value?: string): string {
    return value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  }
}
