import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EventRequirement, QuoteRequestResult } from '../core/models/models';
import { RequirementService } from '../core/services/requirement.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-request-sent',
  standalone: true,
  imports: [RouterLink, InrPipe],
  template: `
    <section class="page-narrow">
      <article class="card success-panel">
        <p class="eyebrow">Request sent</p>
        <h1>{{ result?.confirmationTitle || 'Your request has been sent!' }}</h1>
        <p class="lead">{{ result?.confirmationMessage || 'Your requirement has been shared with up to 6 highly relevant venues.' }}</p>
        @if (requirement) {
          <dl class="success-meta">
            <div><dt>Event type</dt><dd>{{ requirement.eventType }}</dd></div>
            <div><dt>Date</dt><dd>{{ formatDate(requirement.eventDate) }}</dd></div>
            <div><dt>Guest count</dt><dd>{{ requirement.guestCount }} guests</dd></div>
            <div><dt>Budget</dt><dd>{{ requirement.minBudget | inr }} – {{ requirement.maxBudget | inr }}</dd></div>
          </dl>
        }
        <p>Venue partners will review your requirement and send their best quotes.</p>
        <div class="toolbar success-actions">
          <a class="btn btn-primary" routerLink="/customer/enquiries">My Enquiries</a>
          <a class="btn btn-ghost" routerLink="/customer/quotes">View quotes</a>
        </div>
      </article>
    </section>
  `
})
export class RequestSentComponent implements OnInit {
  result?: QuoteRequestResult;
  requirement?: EventRequirement;

  constructor(private route: ActivatedRoute, private requirements: RequirementService) {}

  ngOnInit(): void {
    const raw = sessionStorage.getItem('manch.requestSent');
    if (raw) {
      this.result = JSON.parse(raw) as QuoteRequestResult;
    }
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.requirements.remember(id);
      this.requirements.get(id).subscribe(res => this.requirement = res.data);
    }
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
