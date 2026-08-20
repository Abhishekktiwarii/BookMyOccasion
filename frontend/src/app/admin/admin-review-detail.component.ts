import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Review } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';

@Component({
  selector: 'app-admin-review-detail',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="admin-page">
      <a routerLink="/admin/reviews">← Reviews</a>
      @if (error) { <p class="error">{{ error }}</p> }
      @if (review) {
        <h1>{{ review.venueName }}</h1>
        <p class="muted">Ratings cannot be edited by admin.</p>
        <dl class="success-meta">
          <div><dt>Customer</dt><dd>{{ review.customerName }}</dd></div>
          <div><dt>Rating</dt><dd>{{ review.rating }} / 5</dd></div>
          <div><dt>Verified booking</dt><dd>{{ review.verifiedBooking ? 'Yes' : 'No' }}</dd></div>
          <div><dt>Status</dt><dd>{{ review.hidden ? 'Hidden' : 'Visible' }}</dd></div>
          <div><dt>Date</dt><dd>{{ format(review.createdAt) }}</dd></div>
        </dl>
        <article class="card"><p>{{ review.comment || 'No comment.' }}</p></article>
        <button class="btn btn-primary" type="button" (click)="toggle()">
          {{ review.hidden ? 'Restore review' : 'Hide review' }}
        </button>
      }
    </section>
  `
})
export class AdminReviewDetailComponent implements OnInit {
  review?: Review;
  error = '';

  constructor(private route: ActivatedRoute, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.marketplace.adminReview(id).subscribe({
      next: res => this.review = res.data,
      error: err => this.error = err.message
    });
  }

  toggle(): void {
    if (!this.review) return;
    this.error = '';
    this.marketplace.hideReview(this.review.id, !this.review.hidden).subscribe({
      next: res => this.review = res.data,
      error: err => this.error = err.message
    });
  }

  format(value?: string): string {
    return value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  }
}
