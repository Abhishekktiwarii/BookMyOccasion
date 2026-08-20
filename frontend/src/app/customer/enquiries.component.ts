import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventRequirement, Lead, Quote } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { RequirementService } from '../core/services/requirement.service';

@Component({
  selector: 'app-enquiries',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="section">
      <p class="eyebrow">Customer</p>
      <h1>My Enquiries</h1>
      <p class="lead">Track the event briefs you’ve shared with venue partners.</p>
      <div class="grid-2">
        @for (item of requirements; track item.id) {
          <a class="card enquiry-card" [routerLink]="['/customer/enquiries', item.id]">
            <p class="eyebrow">{{ item.eventType }}</p>
            <h3>{{ item.city }}</h3>
            <p>{{ formatDate(item.eventDate) }}</p>
            <p>{{ item.guestCount }} Guests</p>
            <p class="price">{{ compact(item.minBudget) }}–{{ compact(item.maxBudget) }}</p>
            <p class="enquiry-status">{{ statusFor(item.id) }}</p>
          </a>
        }
      </div>
      @if (!requirements.length) {
        <p class="muted">No enquiries yet. Start with Find My Venue.</p>
        <a class="btn btn-primary" routerLink="/find-venue">Find My Venue</a>
      }
    </section>
  `
})
export class EnquiriesComponent implements OnInit {
  requirements: EventRequirement[] = [];
  leads: Lead[] = [];
  quotes: Quote[] = [];

  constructor(
    private marketplace: MarketplaceService,
    private requirementService: RequirementService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.requirementService.mine().subscribe(res => this.requirements = res.data || []);
    const user = this.auth.user();
    if (!user) return;
    this.marketplace.customerLeads(user.id).subscribe(res => this.leads = res.data || []);
    this.marketplace.quotesForCustomer(user.id).subscribe(res => this.quotes = res.data || []);
  }

  statusFor(requirementId: number): string {
    const quoteCount = this.quotes.filter(item => item.requirementId === requirementId).length;
    if (quoteCount > 0) {
      return quoteCount === 1 ? '1 Quote Received' : `${quoteCount} Quotes Received`;
    }
    if (this.leads.some(item => item.requirementId === requirementId)) {
      return 'Quotes Pending';
    }
    return 'Brief saved';
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  compact(value: number): string {
    if (value >= 100000) {
      const lakhs = value / 100000;
      const text = Number.isInteger(lakhs) ? String(lakhs) : lakhs.toFixed(1).replace(/\.0$/, '');
      return `₹${text}L`;
    }
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  }
}
