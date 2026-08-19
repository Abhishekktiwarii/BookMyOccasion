import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Lead } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-lead-detail',
  standalone: true,
  imports: [FormsModule, InrPipe],
  template: `
    @if (lead) {
      <section class="page-narrow">
        <p class="eyebrow">Lead #{{ lead.id }}</p>
        <h1>{{ lead.eventType }} in {{ lead.city }}</h1>
        <article class="card">
          <p><strong>{{ lead.customerName }}</strong></p>
          <p>Date: {{ lead.eventDate }}</p>
          <p>Guests: {{ lead.guestCount }}</p>
          <p>Budget: {{ lead.minBudget | inr }} – {{ lead.maxBudget | inr }}</p>
          <p>Facilities: {{ lead.facilities.join(', ') || '—' }}</p>
          <p>{{ lead.requirements }}</p>
        </article>

        @if (!lead.quoted) {
          <form class="card form" (ngSubmit)="send()">
            <h3>Send Quote</h3>
            @if (error) { <p class="error">{{ error }}</p> }
            <label>Total price (₹)
              <input type="number" min="1" [(ngModel)]="totalAmount" name="totalAmount" required />
            </label>
            <label class="chip"><input type="checkbox" [(ngModel)]="cateringIncluded" name="catering" /> Catering included</label>
            <label class="chip"><input type="checkbox" [(ngModel)]="decorationIncluded" name="decoration" /> Decoration included</label>
            <label class="chip"><input type="checkbox" [(ngModel)]="parkingIncluded" name="parking" /> Parking included</label>
            <label>Valid until
              <input type="date" [(ngModel)]="validUntil" name="validUntil" />
            </label>
            <label>Notes
              <textarea [(ngModel)]="notes" name="notes" rows="3"></textarea>
            </label>
            <button class="btn btn-primary" type="submit" [disabled]="saving">{{ saving ? 'Sending…' : 'Send Quote' }}</button>
          </form>
        } @else {
          <div class="notice">A quote has already been sent for this lead.</div>
        }
      </section>
    }
  `
})
export class PartnerLeadDetailComponent implements OnInit {
  lead?: Lead;
  totalAmount = 0;
  cateringIncluded = true;
  decorationIncluded = false;
  parkingIncluded = true;
  notes = 'Includes venue hire for the event date.';
  validUntil = '';
  saving = false;
  error = '';

  constructor(private route: ActivatedRoute, private router: Router, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const until = new Date();
    until.setDate(until.getDate() + 14);
    this.validUntil = until.toISOString().slice(0, 10);
    this.marketplace.lead(id).subscribe(res => {
      this.lead = res.data;
      this.totalAmount = Math.round((res.data.minBudget + res.data.maxBudget) / 2);
    });
  }

  send(): void {
    if (!this.lead) return;
    this.saving = true;
    this.marketplace.sendQuote({
      leadId: this.lead.id,
      totalAmount: this.totalAmount,
      cateringIncluded: this.cateringIncluded,
      decorationIncluded: this.decorationIncluded,
      parkingIncluded: this.parkingIncluded,
      notes: this.notes,
      validUntil: this.validUntil
    }).subscribe({
      next: () => this.router.navigate(['/partner/quotes']),
      error: err => {
        this.error = err.message;
        this.saving = false;
      }
    });
  }
}
