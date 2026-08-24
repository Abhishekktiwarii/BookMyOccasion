import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Lead, PartnerDashboard } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-partner-dashboard',
  standalone: true,
  imports: [RouterLink, FormsModule, InrPipe],
  template: `
    <section class="pdash">
      <header class="pdash-hero">
        <div>
          <h1>Welcome back, {{ firstName }}! <span aria-hidden="true">👋</span></h1>
          <p>Here's what's happening with your venue today.</p>
        </div>
        <div class="pdash-hero__art" aria-hidden="true">
          <svg viewBox="0 0 220 160" role="presentation">
            <ellipse cx="160" cy="142" rx="40" ry="10" fill="#ead9b8" opacity=".45"/>
            <rect x="70" y="28" width="108" height="88" rx="14" fill="#fff" stroke="#e4d6c0"/>
            <rect x="86" y="48" width="32" height="22" rx="6" fill="#f3e7d2"/>
            <rect x="126" y="48" width="32" height="22" rx="6" fill="#ead9b8"/>
            <rect x="86" y="78" width="72" height="10" rx="5" fill="#f3e7d2"/>
            <rect x="86" y="92" width="48" height="10" rx="5" fill="#ead9b8"/>
            <path d="M28 118c10-22 30-16 36 0 8-16 26-12 28 6-18-4-32 10-36 22-14-6-26-8-28-28z" fill="#d8c4a2" opacity=".75"/>
            <path d="M188 40c12 8 10 24-4 30 14 2 18 16 6 24-14-8-32-4-38 10 6-22 18-38 36-64z" fill="#c4a574" opacity=".32"/>
          </svg>
        </div>
      </header>

      @if (loading) {
        <div class="pdash-kpis pdash-kpis--skel" aria-busy="true" aria-label="Loading metrics">
          <div></div><div></div><div></div><div></div>
        </div>
        <div class="pdash-wallet pdash-wallet--skel"></div>
        <div class="pdash-board pdash-board--skel"></div>
      } @else if (error) {
        <div class="pdash-empty" role="alert">
          <h2>Unable to load dashboard data.</h2>
          <p>Please try again.</p>
          <button class="btn btn-primary" type="button" (click)="load()">Try again</button>
        </div>
      } @else {
        <div class="pdash-kpis">
          <article class="pdash-kpi pdash-kpi--gold">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0M17 8h4M19 6v4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>New Leads</p>
            <strong>{{ stats?.newLeads || 0 }}</strong>
            <small>Currently new</small>
          </article>
          <article class="pdash-kpi pdash-kpi--green">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0M16.5 7.5l1.6 1.6L21 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Active Leads</p>
            <strong>{{ stats?.activeLeads || stats?.pendingLeads || 0 }}</strong>
            <small>Currently active</small>
          </article>
          <article class="pdash-kpi pdash-kpi--blue">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12l16-7-7 16-2.2-6.8L4 12z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></span>
            <p>Quotes Sent</p>
            <strong>{{ stats?.quotesSent || 0 }}</strong>
            <small>All time</small>
          </article>
          <article class="pdash-kpi pdash-kpi--purple">
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 3v4M16 3v4M3 10h18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
            <p>Bookings</p>
            <strong>{{ stats?.bookings || 0 }}</strong>
            <small>Confirmed bookings</small>
          </article>
        </div>

        <section class="pdash-wallet">
          <header>
            <div>
              <h2>Manch Wallet</h2>
              <p>Track your earnings and wallet balance.</p>
            </div>
            <div class="pdash-wallet__actions">
              <a class="btn btn-primary" routerLink="/partner/wallet">Add Bank Details</a>
              <a class="btn btn-ghost" routerLink="/partner/wallet">View Transactions <span aria-hidden="true">→</span></a>
            </div>
          </header>
          <div class="pdash-wallet__metrics">
            <article>
              <p>Available Balance</p>
              <strong>{{ (stats?.availableBalance || 0) | inr }}</strong>
              <small>Ready to withdraw</small>
            </article>
            <article>
              <p>Held Balance</p>
              <strong>{{ (stats?.heldBalance || 0) | inr }}</strong>
              <small>Processing &amp; upcoming</small>
            </article>
            <article>
              <p>Total Earned</p>
              <strong>{{ (stats?.totalEarned || 0) | inr }}</strong>
              <small>All time earnings</small>
            </article>
          </div>
        </section>

        <section class="pdash-board">
          <div class="pdash-board__bar">
            <nav class="pdash-tabs" aria-label="Dashboard sections">
              <a class="is-on" routerLink="/partner/dashboard">View Leads</a>
              <a routerLink="/partner/wallet">Wallet</a>
              <a routerLink="/partner/quotes">Quotes</a>
            </nav>
            <div class="pdash-tools">
              <label class="pdash-search">
                <span class="sr-only">Search leads</span>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 16l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
                <input type="search" [(ngModel)]="search" name="search" placeholder="Search by customer name, event or city..." />
              </label>
              <button class="btn btn-ghost" type="button" (click)="showFilters = !showFilters" [attr.aria-expanded]="showFilters">Filters</button>
            </div>
          </div>
          @if (showFilters) {
            <label class="pdash-filter">
              <span class="sr-only">Lead status</span>
              <select [(ngModel)]="statusFilter" name="statusFilter">
                <option value="">All Status</option>
                <option value="NEW">New</option>
                <option value="VIEWED">Contacted</option>
                <option value="QUOTE_SENT">Quoted</option>
              </select>
            </label>
          }
          @if (!filteredLeads.length) {
            <div class="pdash-empty">
              <div class="pdash-empty__art" aria-hidden="true">
                <svg viewBox="0 0 180 130" role="presentation">
                  <ellipse cx="90" cy="114" rx="46" ry="10" fill="#ead9b8" opacity=".5"/>
                  <rect x="58" y="24" width="64" height="78" rx="10" fill="#fff" stroke="#e4d6c0"/>
                  <circle cx="118" cy="78" r="16" fill="#f7f1e8" stroke="#c4a574"/>
                  <circle cx="118" cy="78" r="7" fill="none" stroke="#b0893e" stroke-width="2"/>
                </svg>
              </div>
              <h2>No leads yet</h2>
              <p>Qualified customer requests will appear here.</p>
              <a class="btn btn-primary" routerLink="/partner/leads">Explore Leads <span aria-hidden="true">→</span></a>
            </div>
          } @else {
            <div class="pdash-leads">
              @for (lead of filteredLeads; track lead.id) {
                <article class="pdash-lead">
                  <div>
                    <p class="pdash-lead__status" [class.is-new]="lead.status === 'NEW'">{{ statusLabel(lead.status) }}</p>
                    <strong>{{ labelFor(lead.eventType) }} · {{ lead.city }}</strong>
                    <p>{{ formatDate(lead.eventDate) }} · {{ lead.guestCount }} guests · {{ compact(lead.minBudget) }}–{{ compact(lead.maxBudget) }}</p>
                  </div>
                  <a class="btn btn-primary" [routerLink]="['/partner/leads', lead.id]">View Lead</a>
                </article>
              }
            </div>
          }
        </section>
      }
    </section>
  `
})
export class PartnerDashboardComponent implements OnInit {
  stats?: PartnerDashboard;
  loading = true;
  error = '';
  search = '';
  statusFilter = '';
  showFilters = false;

  constructor(private marketplace: MarketplaceService, public auth: AuthService) {}

  get firstName(): string {
    const name = (this.auth.user()?.name || 'there').trim();
    return name.split(/\s+/)[0];
  }

  get filteredLeads(): Lead[] {
    const query = this.search.trim().toLowerCase();
    return (this.stats?.recentLeads || []).filter(lead => {
      if (this.statusFilter && lead.status !== this.statusFilter) return false;
      if (!query) return true;
      return [
        lead.customerName,
        lead.eventType,
        lead.city,
        this.labelFor(lead.eventType)
      ].some(value => String(value || '').toLowerCase().includes(query));
    });
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.marketplace.partnerDashboard().subscribe({
      next: res => {
        this.stats = res.data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load dashboard data.';
        this.loading = false;
      }
    });
  }

  statusLabel(status: string): string {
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
}
