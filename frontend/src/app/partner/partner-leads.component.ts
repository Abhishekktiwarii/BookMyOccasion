import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lead } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { PartnerFilterBarComponent } from './partner-filter-bar.component';
import { PartnerStatusTab, PartnerStatusTabsComponent } from './partner-status-tabs.component';

@Component({
  selector: 'app-partner-leads',
  standalone: true,
  imports: [RouterLink, PartnerFilterBarComponent, PartnerStatusTabsComponent],
  template: `
    <section class="pleads">
      <header class="pleads-hero">
        <div>
          <h1>Leads</h1>
          <p>Manage and respond to customer quote requests.</p>
        </div>
        <div class="pleads-hero__art" aria-hidden="true">
          <svg viewBox="0 0 220 160" role="presentation">
            <ellipse cx="158" cy="142" rx="40" ry="10" fill="#ead9b8" opacity=".45"/>
            <path d="M86 36h52l18 28H68l18-28z" fill="#fff" stroke="#e4d6c0"/>
            <path d="M68 64h88l18 28H50l18-28z" fill="#fbf6ee" stroke="#e4d6c0"/>
            <path d="M50 92h124l-18 28H68l-18-28z" fill="#f3e7d2" stroke="#e4d6c0"/>
            <circle cx="112" cy="50" r="8" fill="#ead9b8"/>
            <circle cx="112" cy="78" r="8" fill="#d8c4a2"/>
            <circle cx="112" cy="110" r="8" fill="#c4a574"/>
            <path d="M28 118c10-22 28-16 34 0 8-16 24-12 28 6-16-4-30 8-34 20-12-6-24-8-28-26z" fill="#d8c4a2" opacity=".75"/>
            <path d="M186 36c12 8 10 24-4 30 14 2 18 16 6 24-14-8-32-4-38 10 6-22 18-38 36-64z" fill="#c4a574" opacity=".32"/>
          </svg>
        </div>
      </header>

      @if (loading) {
        <div class="pleads-kpis pleads-kpis--skel" aria-busy="true" aria-label="Loading lead metrics">
          <div></div><div></div><div></div><div></div>
        </div>
        <div class="pleads-board pleads-board--skel"></div>
      } @else if (error) {
        <div class="pleads-empty" role="alert">
          <h2>Unable to load leads</h2>
          <p>Something went wrong while loading your leads.</p>
          <button class="btn btn-primary" type="button" (click)="load()">Try Again</button>
        </div>
      } @else {
        <div class="pleads-kpis">
          <article class="pleads-kpi pleads-kpi--gold">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="9" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.8 19a5.4 5.4 0 0 1 10.4 0M16 16.2a4.4 4.4 0 0 1 4.8 2.8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Total Leads</p>
            <strong>{{ leads.length }}</strong>
            <small>All time</small>
          </article>
          <article class="pleads-kpi pleads-kpi--green">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>New Leads</p>
            <strong>{{ count('NEW') }}</strong>
            <small>Awaiting review</small>
          </article>
          <article class="pleads-kpi pleads-kpi--blue">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12l16-7-7 16-2.2-6.8L4 12z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></span>
            <p>Active Leads</p>
            <strong>{{ count('NEW') + count('VIEWED') }}</strong>
            <small>Currently active</small>
          </article>
          <article class="pleads-kpi pleads-kpi--purple">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 3v4M16 3v4M3 10h18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Converted Leads</p>
            <strong>{{ convertedCount }}</strong>
            <small>Converted to bookings</small>
          </article>
        </div>

        <section class="pleads-board">
          <app-partner-filter-bar
            label="Filter leads"
            searchPlaceholder="Search by customer, event or city..."
            [search]="search" (searchChange)="search = $event"
            [dateFrom]="dateFrom" (dateFromChange)="dateFrom = $event"
            [dateTo]="dateTo" (dateToChange)="dateTo = $event"
            [status]="statusFilter" (statusChange)="statusFilter = $event"
            [statusOptions]="statusOptions"
            [sort]="sort" (sortChange)="sort = $event"
            (filters)="clearFilters()"
          />
          <app-partner-status-tabs label="Lead status" [tabs]="tabs" [active]="tab" (activeChange)="tab = $event" />

          @if (!leads.length) {
            <div class="pleads-empty">
              <div class="pleads-empty__art" aria-hidden="true">
                <svg viewBox="0 0 180 130" role="presentation">
                  <ellipse cx="90" cy="114" rx="46" ry="10" fill="#ead9b8" opacity=".5"/>
                  <rect x="54" y="22" width="72" height="82" rx="10" fill="#fff" stroke="#e4d6c0"/>
                  <path d="M70 48h40M70 64h40M70 80h24" stroke="#ead9b8" stroke-width="4" stroke-linecap="round"/>
                  <circle cx="122" cy="86" r="16" fill="#f7f1e8" stroke="#c4a574"/>
                </svg>
              </div>
              <h2>No leads yet</h2>
              <p>When customers request quotes, they'll appear here.</p>
              <a class="btn btn-primary" routerLink="/partner/dashboard">Explore Leads <span aria-hidden="true">→</span></a>
            </div>
          } @else if (!filtered.length) {
            <div class="pleads-empty">
              <h2>No leads match these filters</h2>
              <p>Try a different search, date range or status.</p>
              <button class="btn btn-ghost" type="button" (click)="clearFilters()">Reset filters</button>
            </div>
          } @else {
            <div class="pleads-list">
              @for (lead of filtered; track lead.id) {
                <article class="pleads-card">
                  <div class="pleads-card__main">
                    <p class="pleads-card__badge" [class.is-new]="lead.status === 'NEW'">{{ statusLabel(lead.status, lead) }}</p>
                    <h2>{{ labelFor(lead.eventType) }}</h2>
                    <p class="pleads-card__who">{{ lead.customerName || 'Customer' }} · {{ lead.city }}</p>
                    <div class="pleads-card__facts">
                      <span>{{ formatDate(lead.eventDate) }}</span>
                      <span>{{ lead.guestCount }} guests</span>
                      <span>{{ compact(lead.minBudget) }}–{{ compact(lead.maxBudget) }}</span>
                    </div>
                    @if (lead.createdAt) {
                      <p class="pleads-card__time">Received {{ relative(lead.createdAt) }}</p>
                    }
                  </div>
                  <div class="pleads-card__actions">
                    <a class="btn btn-ghost" [routerLink]="['/partner/leads', lead.id]">View Details</a>
                    @if (!lead.quoted && lead.status !== 'REJECTED') {
                      <a class="btn btn-primary" [routerLink]="['/partner/leads', lead.id]">Send Quote</a>
                    }
                  </div>
                </article>
              }
            </div>
          }
        </section>
      }
    </section>
  `
})
export class PartnerLeadsComponent implements OnInit {
  leads: Lead[] = [];
  loading = true;
  error = '';
  search = '';
  statusFilter = '';
  tab = 'all';
  dateFrom = '';
  dateTo = '';
  sort = 'newest';
  statusOptions = [
    { value: 'NEW', label: 'New' },
    { value: 'VIEWED', label: 'Contacted' },
    { value: 'QUOTE_SENT', label: 'Quoted' },
    { value: 'BOOKED', label: 'Converted' }
  ];

  constructor(private marketplace: MarketplaceService) {}

  get convertedCount(): number {
    return this.leads.filter(item => this.isConverted(item)).length;
  }

  get tabs(): PartnerStatusTab[] {
    return [
      { id: 'all', label: 'All Leads', count: this.leads.length },
      { id: 'NEW', label: 'New', count: this.count('NEW') },
      { id: 'VIEWED', label: 'Contacted', count: this.count('VIEWED') },
      { id: 'QUOTE_SENT', label: 'Quoted', count: this.count('QUOTE_SENT') },
      { id: 'BOOKED', label: 'Converted', count: this.convertedCount }
    ];
  }

  get filtered(): Lead[] {
    const query = this.search.trim().toLowerCase();
    const list = this.leads.filter(lead => {
      if (this.tab === 'BOOKED' && !this.isConverted(lead)) return false;
      if (this.tab !== 'all' && this.tab !== 'BOOKED' && lead.status !== this.tab) return false;
      if (this.statusFilter === 'BOOKED' && !this.isConverted(lead)) return false;
      if (this.statusFilter && this.statusFilter !== 'BOOKED' && lead.status !== this.statusFilter) return false;
      if (this.dateFrom && lead.eventDate < this.dateFrom) return false;
      if (this.dateTo && lead.eventDate > this.dateTo) return false;
      if (!query) return true;
      return [
        lead.customerName,
        lead.eventType,
        lead.city,
        this.labelFor(lead.eventType)
      ].some(value => String(value || '').toLowerCase().includes(query));
    });
    return list.sort((a, b) => {
      if (this.sort === 'event') return a.eventDate.localeCompare(b.eventDate);
      const left = a.createdAt || a.eventDate;
      const right = b.createdAt || b.eventDate;
      return this.sort === 'oldest' ? left.localeCompare(right) : right.localeCompare(left);
    });
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.marketplace.partnerLeads().subscribe({
      next: res => {
        this.leads = res.data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load leads.';
        this.loading = false;
      }
    });
  }

  count(status: string): number {
    return this.leads.filter(item => item.status === status).length;
  }

  clearFilters(): void {
    this.search = '';
    this.statusFilter = '';
    this.tab = 'all';
    this.dateFrom = '';
    this.dateTo = '';
    this.sort = 'newest';
  }

  isConverted(lead: Lead): boolean {
    return lead.quoteStatus === 'BOOKED';
  }

  statusLabel(status: string, lead: Lead): string {
    if (this.isConverted(lead)) return 'Converted';
    switch (status) {
      case 'NEW': return 'New lead';
      case 'VIEWED': return 'Contacted';
      case 'QUOTE_SENT': return 'Quoted';
      case 'REJECTED': return 'Rejected';
      case 'EXPIRED': return 'Expired';
      default: return status;
    }
  }

  labelFor(type: string): string {
    return type.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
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

  relative(value: string): string {
    const diff = Date.now() - new Date(value).getTime();
    const minutes = Math.max(0, Math.floor(diff / 60000));
    if (minutes < 60) return minutes <= 1 ? 'just now' : `${minutes} minutes ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return '1 day ago';
    if (days < 30) return `${days} days ago`;
    return this.formatDate(value);
  }
}
