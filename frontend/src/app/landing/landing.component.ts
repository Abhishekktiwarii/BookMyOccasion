import { Component, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EVENT_TYPES, EventType, VenueSummary } from '../core/models/models';
import { AuthService } from '../core/services/auth.service';
import { VenueService } from '../core/services/venue.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

const FAVORITES_KEY = 'manch.favorites';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [FormsModule, RouterLink, InrPipe],
  template: `
    <div class="landing">
      <header class="landing-nav" [class.is-scrolled]="scrolled">
        <a routerLink="/" class="landing-brand">Manch</a>
        <nav class="landing-nav__links">
          <a routerLink="/venues">Explore Venues</a>
          <a href="#events">Events</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#for-venues">For Venues</a>
        </nav>
        <div class="landing-nav__actions">
          @if (auth.isAuthenticated()) {
            <a class="btn btn-ghost landing-nav__ghost" [routerLink]="auth.homePath()">Dashboard</a>
            <button class="btn btn-primary" type="button" (click)="logout()">Logout</button>
          } @else {
            <a class="btn btn-ghost landing-nav__ghost" routerLink="/login">Login</a>
            <a class="btn btn-primary" [routerLink]="customerCta" [queryParams]="customerQuery">Find Your Venue</a>
          }
        </div>
      </header>

      <section class="landing-hero">
        <div class="landing-hero__media" style="background-image: url('https://images.unsplash.com/photo-1519167758481-83f29da8c12f?auto=format&fit=crop&w=2000&q=80')"></div>
        <div class="landing-hero__veil"></div>
        <div class="landing-hero__copy">
          <p class="landing-kicker">A marketplace for exceptional occasions</p>
          <h1>Find the Perfect Place<br />for Your Perfect Moment.</h1>
          <p class="landing-lead">Discover, compare and book exceptional venues for weddings, celebrations and unforgettable events.</p>
          <div class="landing-hero__cta">
            <a class="btn btn-primary btn-lg" [routerLink]="customerCta" [queryParams]="customerQuery">Find Your Venue</a>
            <a class="btn btn-ghost btn-lg landing-hero__ghost" [routerLink]="partnerCta" [queryParams]="partnerQuery">List Your Venue</a>
          </div>
        </div>
      </section>

      <section class="landing-search">
        <form class="landing-search__card" (ngSubmit)="search()">
          <label>Event Type
            <select name="eventType" [(ngModel)]="searchForm.eventType">
              @for (type of eventTypes; track type) {
                <option [value]="type">{{ label(type) }}</option>
              }
            </select>
          </label>
          <label>Location
            <input name="city" [(ngModel)]="searchForm.city" list="landing-cities" placeholder="Pune, Mumbai, Delhi…" />
            <datalist id="landing-cities">
              @for (city of cities; track city) { <option [value]="city"></option> }
            </datalist>
          </label>
          <label>Event Date
            <input type="date" name="eventDate" [(ngModel)]="searchForm.eventDate" />
          </label>
          <label>Number of Guests
            <input type="number" min="1" name="guestCount" [(ngModel)]="searchForm.guestCount" />
          </label>
          <label>Budget
            <input type="number" min="0" name="budget" [(ngModel)]="searchForm.budget" placeholder="₹" />
          </label>
          <button class="btn btn-primary btn-lg" type="submit">Find My Venue</button>
        </form>
      </section>

      <section class="landing-section" id="events">
        <div class="landing-section__head">
          <p class="landing-kicker">Events</p>
          <h2>Occasions, hosted with intention.</h2>
        </div>
        <div class="landing-events">
          @for (event of eventStories; track event.title) {
            <article class="landing-event">
              <img [src]="event.image" [alt]="event.title" />
              <div>
                <h3>{{ event.title }}</h3>
                <p>{{ event.copy }}</p>
              </div>
            </article>
          }
        </div>
      </section>

      <section class="landing-section">
        <div class="landing-section__head">
          <p class="landing-kicker">Featured</p>
          <h2>Exceptional Venues, Curated for You</h2>
        </div>
        <div class="landing-venues">
          @for (venue of featured; track venue.id) {
            <article class="landing-venue">
              <div class="landing-venue__media">
                <img [src]="venue.primaryImageUrl" [alt]="venue.name" />
                <span class="landing-venue__type">{{ label(venue.venueType) }}</span>
                <button type="button" class="landing-heart" [class.is-on]="isFavorite(venue.id)" (click)="toggleFavorite(venue.id)" [attr.aria-label]="'Favourite ' + venue.name">♥</button>
              </div>
              <div class="landing-venue__body">
                <p class="muted">{{ venue.area }}, {{ venue.city }} · ★ {{ venue.rating }}</p>
                <h3>{{ venue.name }}</h3>
                <p>{{ shortDescription(venue) }}</p>
                <p class="landing-venue__meta">{{ venue.minCapacity }}–{{ venue.maxCapacity }} guests · from {{ venue.minPrice | inr }}</p>
                <a class="btn btn-primary" [routerLink]="['/venues', venue.id]">View Venue</a>
              </div>
            </article>
          }
        </div>
      </section>

      <section class="landing-section landing-section--dark" id="how-it-works">
        <div class="landing-section__head">
          <p class="landing-kicker">The process</p>
          <h2>How Manch Works</h2>
        </div>
        <div class="landing-steps">
          <article>
            <span>01</span>
            <h3>Tell Us What You Need</h3>
            <p>Share your event, location, guest count, budget and preferences.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Discover Your Best Matches</h3>
            <p>Manch matches your requirements with the most relevant venues.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Compare, Choose & Book</h3>
            <p>Compare offers, request quotes and book your perfect venue.</p>
          </article>
        </div>
      </section>

      <section class="landing-section" id="why">
        <div class="landing-section__head">
          <p class="landing-kicker">Why Manch</p>
          <h2>A calmer way to choose well.</h2>
        </div>
        <div class="landing-why">
          @for (item of why; track item.title) {
            <article>
              <h3>{{ item.title }}</h3>
              <p>{{ item.copy }}</p>
            </article>
          }
        </div>
      </section>

      <section class="landing-partner" id="for-venues">
        <div>
          <p class="landing-kicker">For venue partners</p>
          <h2>Your Venue Deserves the Right Audience.</h2>
          <p>Reach high-intent customers who are actively looking for a venue like yours.</p>
          <a class="btn btn-primary btn-lg" routerLink="/signup" [queryParams]="{ role: 'VENUE_PARTNER' }">List Your Venue</a>
        </div>
      </section>

      <section class="landing-final">
        <h2>Your Occasion Deserves a Manch.</h2>
        <a class="btn btn-primary btn-lg" routerLink="/venues">Start Exploring</a>
      </section>

      <footer class="landing-footer" id="about">
        <div>
          <strong>Manch</strong>
          <p>A premium marketplace for discovering and booking exceptional venues for important occasions.</p>
        </div>
        <div>
          <p>Explore</p>
          <a routerLink="/venues">Venues</a>
          <a href="#events">Events</a>
          <a href="#how-it-works">How It Works</a>
        </div>
        <div>
          <p>For Venues</p>
          <a routerLink="/signup" [queryParams]="{ role: 'VENUE_PARTNER' }">List Your Venue</a>
          <a routerLink="/login" [queryParams]="{ role: 'VENUE_PARTNER' }">Partner login</a>
        </div>
        <div id="contact">
          <p>About</p>
          <a href="#about">About</a>
          <a href="mailto:hello@manch.live">Contact</a>
          <a href="#legal">Privacy</a>
          <a href="#legal">Terms</a>
        </div>
        <div id="legal">
          <p>Follow</p>
          <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </footer>
    </div>
  `
})
export class LandingComponent implements OnInit {
  scrolled = false;
  eventTypes = EVENT_TYPES;
  cities: string[] = [];
  featured: VenueSummary[] = [];
  favorites = new Set<number>(this.readFavorites());
  searchForm = {
    eventType: 'WEDDING' as EventType,
    city: 'Pune',
    eventDate: this.defaultDate(),
    guestCount: 250,
    budget: 800000
  };

  eventStories = [
    {
      title: 'Weddings',
      copy: 'From palace lawns to quiet courtyards — venues chosen for ceremony, not spectacle.',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80'
    },
    {
      title: 'Celebrations',
      copy: 'Engagements, anniversaries and gatherings with the intimacy they deserve.',
      image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=80'
    },
    {
      title: 'Corporate',
      copy: 'Board dinners, offsites and conferences in rooms that still feel considered.',
      image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80'
    }
  ];

  why = [
    { title: 'Curated Matches', copy: 'Every shortlist is shaped by your occasion, city, guests and budget — not by ads.' },
    { title: 'Verified Venue Information', copy: 'Capacities, facilities and photography reviewed so you can trust what you see.' },
    { title: 'Transparent Comparisons', copy: 'Quotes sit side by side. Inclusions, pricing and validity are never hidden.' },
    { title: 'Qualified Venue Quotes', copy: 'Venues receive serious briefs. You receive considered offers, not noise.' }
  ];

  fallback: VenueSummary[] = [
    {
      id: 1, name: 'Royal Orchid Banquets', city: 'Pune', area: 'Koregaon Park', address: 'Koregaon Park',
      minCapacity: 200, maxCapacity: 800, minPrice: 450000, maxPrice: 1200000, rating: 4.8, reviewCount: 186,
      venueType: 'BANQUET_HALL', verified: true,
      primaryImageUrl: 'https://images.unsplash.com/photo-1519167758481-83f29da8c12f?auto=format&fit=crop&w=1400&q=80',
      facilities: ['Parking', 'Catering', 'AC']
    },
    {
      id: 2, name: 'Grand Palace', city: 'Pune', area: 'Kalyani Nagar', address: 'Kalyani Nagar',
      minCapacity: 300, maxCapacity: 1200, minPrice: 550000, maxPrice: 1600000, rating: 4.7, reviewCount: 142,
      venueType: 'PALACE', verified: true,
      primaryImageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=80',
      facilities: ['Parking', 'Catering']
    },
    {
      id: 3, name: 'Celebration Garden', city: 'Pune', area: 'Baner', address: 'Baner',
      minCapacity: 150, maxCapacity: 600, minPrice: 280000, maxPrice: 750000, rating: 4.6, reviewCount: 98,
      venueType: 'GARDEN', verified: true,
      primaryImageUrl: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1400&q=80',
      facilities: ['Outdoor Space']
    }
  ];

  constructor(public auth: AuthService, private venues: VenueService, private router: Router) {}

  get customerCta(): string {
    return this.auth.user()?.role === 'CUSTOMER' ? '/find-venue' : '/login';
  }

  get customerQuery() {
    return this.auth.user()?.role === 'CUSTOMER' ? {} : { role: 'CUSTOMER', redirect: '/find-venue' };
  }

  get partnerCta(): string {
    return this.auth.user()?.role === 'VENUE_PARTNER' ? '/partner' : '/signup';
  }

  get partnerQuery() {
    return this.auth.user()?.role === 'VENUE_PARTNER' ? {} : { role: 'VENUE_PARTNER' };
  }

  ngOnInit(): void {
    this.featured = this.fallback;
    this.venues.featured().subscribe({
      next: res => {
        const rows = res.data || [];
        this.featured = rows.length ? rows.slice(0, 6) : this.fallback;
      },
      error: () => this.featured = this.fallback
    });
    this.venues.cities().subscribe({
      next: res => this.cities = res.data || [],
      error: () => this.cities = ['Pune', 'Mumbai', 'Bengaluru', 'Delhi', 'Hyderabad']
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled = window.scrollY > 24;
  }

  label(value: string): string {
    return value.split('_').join(' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }

  shortDescription(venue: VenueSummary): string {
    return `A ${this.label(venue.venueType).toLowerCase()} in ${venue.area}, suited to gatherings of ${venue.minCapacity}–${venue.maxCapacity} guests.`;
  }

  isFavorite(id: number): boolean {
    return this.favorites.has(id);
  }

  toggleFavorite(id: number): void {
    if (this.favorites.has(id)) this.favorites.delete(id);
    else this.favorites.add(id);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...this.favorites]));
  }

  search(): void {
    const queryParams = {
      eventType: this.searchForm.eventType,
      city: this.searchForm.city,
      eventDate: this.searchForm.eventDate,
      guestCount: this.searchForm.guestCount,
      maxBudget: this.searchForm.budget
    };
    if (this.auth.user()?.role === 'CUSTOMER') {
      void this.router.navigate(['/find-venue'], { queryParams });
      return;
    }
    const redirect = this.router.createUrlTree(['/find-venue'], { queryParams }).toString();
    void this.router.navigate(['/login'], { queryParams: { role: 'CUSTOMER', redirect } });
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }

  private defaultDate(): string {
    const date = new Date();
    date.setMonth(date.getMonth() + 4);
    return date.toISOString().slice(0, 10);
  }

  private readFavorites(): number[] {
    try {
      return JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    } catch {
      return [];
    }
  }
}
