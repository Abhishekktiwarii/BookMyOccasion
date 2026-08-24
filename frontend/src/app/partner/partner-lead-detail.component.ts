import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Lead } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-lead-detail',
  standalone: true,
  imports: [FormsModule, InrPipe, RouterLink],
  template: `
    @if (error && !lead) {
      <section class="pdash pdetail">
        <p class="error">{{ error }}</p>
        <a class="btn btn-ghost" routerLink="/partner/leads">Back to Leads</a>
      </section>
    }
    @if (lead) {
      <section class="pdash pdetail">
        <p class="eyebrow">{{ lead.status === 'NEW' ? 'NEW LEAD' : statusLabel(lead.status) }}</p>
        <h1>{{ lead.eventType }} request</h1>
        <article class="card">
          <dl class="success-meta">
            <div><dt>Location</dt><dd>{{ lead.city }}</dd></div>
            <div><dt>Date</dt><dd>{{ formatDate(lead.eventDate) }}</dd></div>
            <div><dt>Guests</dt><dd>{{ lead.guestCount }}</dd></div>
            <div><dt>Budget</dt><dd>{{ lead.minBudget | inr }} – {{ lead.maxBudget | inr }}</dd></div>
          </dl>
          <h3>Requirements</h3>
          <ul class="plain">
            @for (item of lead.facilities; track item) {
              <li>✓ {{ item }}</li>
            }
          </ul>
          @if (lead.requirements) { <p>{{ lead.requirements }}</p> }
        </article>

        @if (!lead.quoted && lead.status !== 'REJECTED') {
          <div class="toolbar">
            <button class="btn btn-ghost" type="button" (click)="reject()" [disabled]="saving">Reject Lead</button>
          </div>
          <form class="card form" (ngSubmit)="send()">
            <h3>Send Quote</h3>
            @if (error) { <p class="error">{{ error }}</p> }
            <label>Total Amount (₹)
              <input type="number" min="1" [(ngModel)]="totalAmount" name="totalAmount" required />
            </label>
            <label class="chip"><input type="checkbox" [(ngModel)]="cateringIncluded" name="catering" /> Catering included</label>
            <label class="chip"><input type="checkbox" [(ngModel)]="decorationIncluded" name="decoration" /> Decoration included</label>
            <label class="chip"><input type="checkbox" [(ngModel)]="parkingIncluded" name="parking" /> Parking included</label>
            <label>Valid Until
              <input type="date" [(ngModel)]="validUntil" name="validUntil" />
            </label>
            <label>Notes
              <textarea [(ngModel)]="notes" name="notes" rows="3" placeholder="Vegetarian catering available."></textarea>
            </label>
            <button class="btn btn-primary btn-lg" type="submit" [disabled]="saving">{{ saving ? 'Sending…' : 'Send Quote' }}</button>
          </form>
        } @else if (lead.quoted) {
          <div class="notice">A quote has already been sent for this lead.</div>
        } @else {
          <div class="notice">This lead was rejected.</div>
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
  private leadId = 0;

  constructor(private route: ActivatedRoute, private router: Router, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    this.leadId = Number(this.route.snapshot.paramMap.get('id'));
    const until = new Date();
    until.setDate(until.getDate() + 14);
    this.validUntil = until.toISOString().slice(0, 10);
    this.marketplace.lead(this.leadId).subscribe({
      next: res => {
        this.populate(res.data);
        if (res.data.status === 'NEW') {
          this.marketplace.markLeadViewed(this.leadId).subscribe({
            next: viewed => this.populate(viewed.data),
            error: () => undefined
          });
        }
      },
      error: err => this.error = err.message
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

  reject(): void {
    if (!this.lead) return;
    this.saving = true;
    this.marketplace.rejectLead(this.lead.id).subscribe({
      next: res => {
        this.populate(res.data);
        this.saving = false;
      },
      error: err => {
        this.error = err.message;
        this.saving = false;
      }
    });
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  statusLabel(status: string): string {
    switch (status) {
      case 'VIEWED': return 'Viewed';
      case 'QUOTE_SENT': return 'Quote sent';
      case 'REJECTED': return 'Rejected';
      default: return status;
    }
  }

  private populate(lead: Lead): void {
    this.lead = lead;
    this.totalAmount = Math.round((lead.minBudget + lead.maxBudget) / 2);
  }
}
