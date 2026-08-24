import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CreateRequirement, EVENT_TYPES, FACILITY_OPTIONS } from '../core/models/models';
import { RequirementService } from '../core/services/requirement.service';
import { VenueService } from '../core/services/venue.service';

@Component({
  selector: 'app-requirement-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="find-page">
      <header class="find-hero">
        <div class="find-hero__copy">
          <h1>Find My Venue</h1>
          <p class="find-hero__lead">Tell us what you're planning. We'll find<br />the right venues for you.</p>
          <p class="find-hero__body">Share your event requirements once and Manch will match you with the most relevant venues based on location, date, guest count, budget and preferences.</p>
        </div>
        <div class="find-hero__visual">
          <div class="find-hero__icon" aria-hidden="true">
            <svg viewBox="0 0 88 88">
              <rect x="18" y="22" width="44" height="42" rx="8" fill="#fff" stroke="#c4a574" stroke-width="2"/>
              <path d="M18 34h44" stroke="#c4a574" stroke-width="2"/>
              <rect x="18" y="22" width="44" height="12" fill="#c4a574"/>
              <circle cx="62" cy="58" r="14" fill="#f7f1e8" stroke="#c4a574" stroke-width="2"/>
              <circle cx="62" cy="58" r="6" fill="none" stroke="#b0893e" stroke-width="2"/>
              <path d="M67 64l8 8" stroke="#b0893e" stroke-width="2.2" stroke-linecap="round"/>
            </svg>
          </div>
          <div
            class="find-hero__media"
            role="img"
            aria-label="Elegant wedding venue setup with warm lighting"
            style="background-image: url('https://images.unsplash.com/photo-1519167758481-83f29da8c12f?auto=format&fit=crop&w=1400&q=80')"
          ></div>
        </div>
      </header>

      <ol class="find-steps" aria-label="Find My Venue steps">
        @for (item of steps; track item.id) {
          <li [class.is-current]="step === item.id" [class.is-done]="step > item.id">
            <button type="button" (click)="goToStep(item.id)" [attr.aria-current]="step === item.id ? 'step' : null">
              <span>{{ step > item.id ? '✓' : item.num }}</span>
              <strong>{{ item.title }}</strong>
              <p>{{ item.hint }}</p>
            </button>
          </li>
        }
      </ol>

      <form class="find-card" (ngSubmit)="submit()" novalidate>
        <header class="find-card__head">
          <div>
            <h2>{{ currentStep.title }}</h2>
            <p>{{ currentStep.cardHint }}</p>
          </div>
        </header>

        <div id="find-step-1" (focusin)="setStep(1)">
        <label class="find-label">
          <span class="find-label__row">
            Describe your event in your own words
            <span class="find-ai-badge">AI-powered</span>
          </span>
          <span class="find-hint">Tell us what you need naturally. Manch can use your description to understand your requirements.</span>
          <textarea
            [(ngModel)]="freeText"
            name="freeText"
            rows="4"
            placeholder="I'm planning a wedding in Pune for around 500 guests, with a budget of ₹8 lakh. I need parking, catering and an outdoor space."
          ></textarea>
        </label>
        <div class="find-ai">
          <p class="find-ai__status" [class.is-muted]="!aiAvailable">{{ aiStatus }}</p>
          @if (aiAvailable) {
            <button class="btn btn-ghost" type="button" (click)="parse()" [disabled]="parsing || !freeText.trim()">
              {{ parsing ? 'Reading…' : 'Fill form with AI' }}
            </button>
          }
        </div>
        @if (error) { <p class="error">{{ error }}</p> }

        <div class="find-grid">
          <label class="find-label">Event type
            <select [(ngModel)]="form.eventType" name="eventType" required>
              @for (type of eventTypes; track type) {
                <option [value]="type">{{ labelFor(type) }}</option>
              }
            </select>
          </label>
        </div>
        </div>

        <div class="find-section" id="find-step-2" (focusin)="setStep(2)">
          <h3>Location &amp; date</h3>
          <p class="find-hint">When and where is the event?</p>
          <div class="find-grid">
            <label class="find-label">City
              <input [(ngModel)]="form.city" name="city" required list="cities" autocomplete="address-level2" />
              <datalist id="cities">
                @for (city of cities; track city) { <option [value]="city"></option> }
              </datalist>
            </label>
            <label class="find-label">Event date
              <input type="date" [(ngModel)]="form.eventDate" name="eventDate" required />
            </label>
          </div>
        </div>

        <div class="find-section" id="find-step-3" (focusin)="setStep(3)">
          <h3>Size &amp; budget</h3>
          <p class="find-hint">Help us narrow down the best options</p>
          <div class="find-grid">
            <label class="find-label">Guest count
              <input type="number" min="1" [(ngModel)]="form.guestCount" name="guestCount" required />
            </label>
            <label class="find-label">Min budget (₹)
              <span class="find-rupee">
                <input type="number" min="0" [(ngModel)]="form.minBudget" name="minBudget" required />
              </span>
            </label>
            <label class="find-label">Max budget (₹)
              <span class="find-rupee">
                <input type="number" min="0" [(ngModel)]="form.maxBudget" name="maxBudget" required />
              </span>
            </label>
          </div>
        </div>

        <div class="find-section" id="find-step-4" (focusin)="setStep(4)">
          <h3>What matters to you?</h3>
          <p class="find-hint">Choose everything you'd like your venue to have.</p>
          <div class="find-facilities" role="group" aria-label="Venue facilities">
            @for (facility of facilities; track facility) {
              <button
                class="find-facility"
                type="button"
                [class.is-on]="selected(facility)"
                [attr.aria-pressed]="selected(facility)"
                (click)="toggle(facility)"
              >
                <span class="find-facility__icon" aria-hidden="true">
                  @switch (facility) {
                    @case ('Parking') {
                      <svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="7.5" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/><path d="M5 11l2.2-5h9.6L19 11" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                    }
                    @case ('Catering') {
                      <svg viewBox="0 0 24 24"><path d="M4 18h16M7 18V8a5 5 0 0 1 10 0v10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 11h6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                    }
                    @case ('AC') {
                      <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 17c.8-1 2-1 2.8 0s2 1 2.8 0 2-1 2.8 0" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                    }
                    @case ('Decoration') {
                      <svg viewBox="0 0 24 24"><path d="M12 3c4 4 6 7 6 10a6 6 0 1 1-12 0c0-3 2-6 6-10z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                    }
                    @case ('Rooms') {
                      <svg viewBox="0 0 24 24"><path d="M4 19V8l8-4 8 4v11" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 19v-6h6v6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                    }
                    @case ('DJ') {
                      <svg viewBox="0 0 24 24"><circle cx="8" cy="14" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="14" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 11V6h8v5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                    }
                    @default {
                      <svg viewBox="0 0 24 24"><path d="M4 18h16M6 18l3-8 3 8 3-6 3 6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="6" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
                    }
                  }
                </span>
                <span>{{ facility }}</span>
                <span class="find-facility__check" aria-hidden="true">{{ selected(facility) ? '✓' : '' }}</span>
              </button>
            }
          </div>

        <label class="find-label">
          Anything else?
          <span class="find-hint">Tell us anything else that would help us find the right venue.</span>
          <textarea
            [(ngModel)]="form.requirements"
            name="requirements"
            rows="3"
            placeholder="Prefer a lawn with indoor backup, valet parking, vegetarian + non-veg counters..."
          ></textarea>
        </label>
        </div>

        <button class="btn btn-primary find-submit" type="submit" [disabled]="saving">
          {{ saving ? 'Finding your best venues...' : 'Find My Venues →' }}
        </button>
        <p class="find-secure">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v6c0 5-3.2 8.2-7 9.5C8.2 20.2 5 17 5 12V6l7-3z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9.5 12.2 11.4 14l3.4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
          It takes less than a minute
        </p>
      </form>

      <ul class="find-trust">
        <li>
          <span aria-hidden="true">✓</span>
          <strong>Verified Venues</strong>
          <p>Quality checked</p>
        </li>
        <li>
          <span aria-hidden="true">◎</span>
          <strong>Best Matches</strong>
          <p>Relevant venue recommendations</p>
        </li>
        <li>
          <span aria-hidden="true">₹</span>
          <strong>Better Prices</strong>
          <p>Competitive quotes</p>
        </li>
        <li>
          <span aria-hidden="true">⌂</span>
          <strong>Secure Booking</strong>
          <p>Trusted transactions</p>
        </li>
      </ul>
    </section>
  `
})
export class RequirementFormComponent implements OnInit {
  eventTypes = EVENT_TYPES;
  facilities = FACILITY_OPTIONS;
  cities: string[] = [];
  freeText = '';
  aiAvailable = false;
  parsing = false;
  saving = false;
  error = '';
  step = 1;
  readonly steps = [
    { id: 1, num: '01', title: 'Event', hint: 'Tell us about your event', cardHint: 'Start with the basics' },
    { id: 2, num: '02', title: 'Location & Date', hint: 'When & where', cardHint: 'Choose the city and event date' },
    { id: 3, num: '03', title: 'Budget & Guests', hint: 'Set your range', cardHint: 'Help us narrow down the best options' },
    { id: 4, num: '04', title: 'Preferences', hint: 'What matters most', cardHint: 'Choose facilities and any extra notes' }
  ];
  form: CreateRequirement = {
    eventType: 'WEDDING',
    city: 'Pune',
    eventDate: this.defaultDate(),
    guestCount: 500,
    minBudget: 400000,
    maxBudget: 800000,
    requirements: '',
    facilities: ['Parking', 'Catering']
  };

  constructor(
    private requirements: RequirementService,
    private venues: VenueService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  get aiStatus(): string {
    if (this.parsing) return 'Reading your description…';
    if (!this.aiAvailable) return 'AI parsing unavailable — use the form';
    return 'Manch can fill the form from your description.';
  }

  get currentStep() {
    return this.steps[this.step - 1] ?? this.steps[0];
  }

  setStep(step: number): void {
    if (this.step !== step) {
      this.step = step;
    }
  }

  goToStep(step: number): void {
    this.step = step;
    const section = document.getElementById('find-step-' + step);
    const field = section?.querySelector<HTMLElement>('input, select, textarea, button.find-facility');
    field?.focus();
    section?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  }

  ngOnInit(): void {
    this.venues.cities().subscribe(res => this.cities = res.data || []);
    this.requirements.aiStatus().subscribe(res => this.aiAvailable = !!res.data?.available);
    const q = this.route.snapshot.queryParamMap;
    const eventType = q.get('eventType');
    if (eventType && this.eventTypes.includes(eventType as typeof this.form.eventType)) {
      this.form.eventType = eventType as typeof this.form.eventType;
    }
    if (q.get('city')) this.form.city = q.get('city')!;
    if (q.get('eventDate')) this.form.eventDate = q.get('eventDate')!;
    const guests = Number(q.get('guestCount'));
    if (guests > 0) this.form.guestCount = guests;
    const budget = Number(q.get('maxBudget'));
    if (budget > 0) {
      this.form.maxBudget = budget;
      this.form.minBudget = Math.round(budget * 0.5);
    }
  }

  labelFor(type: string): string {
    return type.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  }

  selected(facility: string): boolean {
    return this.form.facilities.includes(facility);
  }

  toggle(facility: string): void {
    this.form.facilities = this.form.facilities.includes(facility)
      ? this.form.facilities.filter(item => item !== facility)
      : [...this.form.facilities, facility];
  }

  parse(): void {
    this.error = '';
    this.parsing = true;
    this.requirements.parse(this.freeText).subscribe({
      next: res => {
        this.form = { ...this.form, ...res.data, facilities: res.data.facilities || [] };
        this.parsing = false;
      },
      error: err => {
        this.error = err.message || 'Could not parse. Fill the form instead.';
        this.parsing = false;
      }
    });
  }

  submit(): void {
    this.error = '';
    this.saving = true;
    this.requirements.create(this.form).subscribe({
      next: res => {
        this.requirements.remember(res.data.id);
        this.router.navigate(['/recommendations', res.data.id]);
      },
      error: err => {
        this.error = err.message || 'Could not save requirement';
        this.saving = false;
      }
    });
  }

  private defaultDate(): string {
    const date = new Date();
    date.setMonth(date.getMonth() + 4);
    return date.toISOString().slice(0, 10);
  }
}
