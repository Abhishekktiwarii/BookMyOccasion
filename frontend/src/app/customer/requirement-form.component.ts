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
    <section class="page-narrow">
      <p class="eyebrow">Customer</p>
      <h1>Find My Venue</h1>
      <p class="lead">Share your event once. We’ll match the 6 most relevant venues.</p>

      <form class="card form" (ngSubmit)="submit()">
        <label>Describe in plain English (optional)
          <textarea [(ngModel)]="freeText" name="freeText" rows="2" placeholder="I need a classy wedding venue in Pune for around 500 people under 8 lakh with parking and catering."></textarea>
        </label>
        <button class="btn btn-ghost" type="button" (click)="parse()" [disabled]="parsing || !aiAvailable">
          {{ aiAvailable ? (parsing ? 'Reading…' : 'Fill form with AI') : 'AI parsing unavailable — use the form' }}
        </button>
        @if (error) { <p class="error">{{ error }}</p> }

        <div class="form-grid">
          <label>Event type
            <select [(ngModel)]="form.eventType" name="eventType" required>
              @for (type of eventTypes; track type) {
                <option [value]="type">{{ type }}</option>
              }
            </select>
          </label>
          <label>City
            <input [(ngModel)]="form.city" name="city" required list="cities" />
            <datalist id="cities">
              @for (city of cities; track city) { <option [value]="city"></option> }
            </datalist>
          </label>
          <label>Event date
            <input type="date" [(ngModel)]="form.eventDate" name="eventDate" required />
          </label>
          <label>Guest count
            <input type="number" min="1" [(ngModel)]="form.guestCount" name="guestCount" required />
          </label>
          <label>Min budget (₹)
            <input type="number" min="0" [(ngModel)]="form.minBudget" name="minBudget" required />
          </label>
          <label>Max budget (₹)
            <input type="number" min="0" [(ngModel)]="form.maxBudget" name="maxBudget" required />
          </label>
        </div>

        <p class="label">Facilities</p>
        <div class="chips">
          @for (facility of facilities; track facility) {
            <label class="chip">
              <input type="checkbox" [checked]="form.facilities.includes(facility)" (change)="toggle(facility)" />
              {{ facility }}
            </label>
          }
        </div>

        <label>Anything else?
          <textarea [(ngModel)]="form.requirements" name="requirements" rows="3" placeholder="Prefer a lawn with indoor backup, valet parking, vegetarian + non-veg counters."></textarea>
        </label>

        <button class="btn btn-primary btn-lg" type="submit" [disabled]="saving">
          {{ saving ? 'Matching venues…' : 'Find My Venues' }}
        </button>
      </form>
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
