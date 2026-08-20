import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VenueSummary } from '../../core/models/models';
import { InrPipe } from '../pipes/inr.pipe';

@Component({
  selector: 'app-venue-card',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <article class="venue-card">
      <a [routerLink]="['/venues', venue.id]" [queryParams]="queryParams" class="venue-card__media">
        <img [src]="venue.primaryImageUrl" [alt]="venue.name" />
        @if (venue.matchScore || venue.matchPercent) {
          <span class="badge badge-gold">{{ venue.matchScore ?? venue.matchPercent }}% Match</span>
        }
        @if (venue.verified) {
          <span class="badge badge-ink">Verified</span>
        }
      </a>
      <div class="venue-card__body">
        <p class="eyebrow">{{ venue.venueType.split('_').join(' ') }} · {{ venue.city }}</p>
        <h3><a [routerLink]="['/venues', venue.id]" [queryParams]="queryParams">{{ venue.name }}</a></h3>
        <p class="muted">{{ venue.area }} · {{ venue.minCapacity }}–{{ venue.maxCapacity }} guests</p>
        @if (venue.matchingSummary) {
          <p class="muted venue-card__summary">{{ venue.matchingSummary }}</p>
        }
        <p class="price">{{ venue.minPrice | inr }} – {{ venue.maxPrice | inr }}</p>
        <p class="rating">★ {{ venue.rating }} <span class="muted">({{ venue.reviewCount }})</span></p>
        <div class="venue-card__actions">
          <a class="btn btn-primary" [routerLink]="['/venues', venue.id]" [queryParams]="queryParams">View details</a>
          <button class="btn btn-ghost" type="button" (click)="compare.emit(venue.id)">
            {{ compared ? 'Remove' : 'Compare' }}
          </button>
        </div>
      </div>
    </article>
  `
})
export class VenueCardComponent {
  @Input({ required: true }) venue!: VenueSummary;
  @Input() compared = false;
  @Input() requirementId?: number | null;
  @Output() compare = new EventEmitter<number>();

  get queryParams(): Record<string, number> | null {
    return this.requirementId ? { requirementId: this.requirementId } : null;
  }
}
