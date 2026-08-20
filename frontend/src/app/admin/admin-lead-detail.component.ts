import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Lead } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-lead-detail',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="admin-page">
      <a routerLink="/admin/leads">← Leads</a>
      @if (error) { <p class="error">{{ error }}</p> }
      @if (lead) {
        <p class="eyebrow">Lead #{{ lead.id }}</p>
        <h1>{{ lead.eventType }} · {{ lead.city }}</h1>
        <p class="muted">View only — business data is not editable here.</p>
        <dl class="success-meta">
          <div><dt>Customer</dt><dd>{{ lead.customerName }}</dd></div>
          <div><dt>Matched venue</dt><dd>{{ lead.venueName }} · {{ lead.venueCity }}</dd></div>
          <div><dt>Event date</dt><dd>{{ lead.eventDate }}</dd></div>
          <div><dt>Guest count</dt><dd>{{ lead.guestCount }}</dd></div>
          <div><dt>Budget</dt><dd>{{ lead.minBudget | inr }} – {{ lead.maxBudget | inr }}</dd></div>
          <div><dt>Lead status</dt><dd>{{ lead.status }}</dd></div>
          <div><dt>Quote status</dt><dd>{{ lead.quoteStatus || (lead.quoted ? 'QUOTE_SENT' : 'Not sent') }}</dd></div>
          <div><dt>Created</dt><dd>{{ format(lead.createdAt) }}</dd></div>
        </dl>
        <article class="card">
          <h2>Customer requirement</h2>
          <p>{{ lead.requirements || 'No additional notes.' }}</p>
          <p class="muted">{{ lead.facilities.join(', ') }}</p>
        </article>
        @if (lead.quoteId) {
          <a class="btn btn-primary" [routerLink]="['/admin/quotes', lead.quoteId]">Open quote</a>
        }
      }
    </section>
  `
})
export class AdminLeadDetailComponent implements OnInit {
  lead?: Lead;
  error = '';

  constructor(private route: ActivatedRoute, private marketplace: MarketplaceService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.marketplace.adminLead(id).subscribe({
      next: res => this.lead = res.data,
      error: err => this.error = err.message
    });
  }

  format(value?: string): string {
    return value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  }
}
