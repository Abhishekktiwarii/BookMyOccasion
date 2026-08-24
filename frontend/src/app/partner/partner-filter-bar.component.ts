import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface PartnerFilterOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-partner-filter-bar',
  standalone: true,
  imports: [FormsModule],
  template: `
    <form class="pfilter" (submit)="$event.preventDefault()" [attr.aria-label]="label">
      <label class="pfilter-search">
        <span class="sr-only">{{ searchPlaceholder }}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 16l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        <input type="search" [ngModel]="search" (ngModelChange)="searchChange.emit($event)" name="search" [placeholder]="searchPlaceholder" />
      </label>
      @if (showDates) {
        <label class="pfilter-date">
          <span class="sr-only">Start date</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 3v4M16 3v4M3 10h18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          <input type="date" [ngModel]="dateFrom" (ngModelChange)="dateFromChange.emit($event)" name="dateFrom" aria-label="Start date" />
        </label>
        <label class="pfilter-date">
          <span class="sr-only">End date</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 3v4M16 3v4M3 10h18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          <input type="date" [ngModel]="dateTo" (ngModelChange)="dateToChange.emit($event)" name="dateTo" aria-label="End date" />
        </label>
      }
      @if (showStatus) {
        <label>
          <span class="sr-only">Status</span>
          <select [ngModel]="status" (ngModelChange)="statusChange.emit($event)" name="status">
            <option value="">{{ statusPlaceholder }}</option>
            @for (option of statusOptions; track option.value) {
              <option [value]="option.value">{{ option.label }}</option>
            }
          </select>
        </label>
      }
      <ng-content />
      @if (showSort) {
        <label>
          <span class="sr-only">Sort</span>
          <select [ngModel]="sort" (ngModelChange)="sortChange.emit($event)" name="sort">
            @for (option of sortOptions; track option.value) {
              <option [value]="option.value">{{ option.label }}</option>
            }
          </select>
        </label>
      }
      <button class="btn btn-ghost pfilter-btn" type="button" (click)="filters.emit()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        Filters
      </button>
    </form>
  `
})
export class PartnerFilterBarComponent {
  @Input() label = 'Filter';
  @Input() searchPlaceholder = 'Search...';
  @Input() statusPlaceholder = 'All Status';
  @Input() showDates = true;
  @Input() showStatus = true;
  @Input() showSort = true;
  @Input() statusOptions: PartnerFilterOption[] = [];
  @Input() sortOptions: PartnerFilterOption[] = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'event', label: 'Event Date' }
  ];
  @Input() search = '';
  @Output() searchChange = new EventEmitter<string>();
  @Input() dateFrom = '';
  @Output() dateFromChange = new EventEmitter<string>();
  @Input() dateTo = '';
  @Output() dateToChange = new EventEmitter<string>();
  @Input() status = '';
  @Output() statusChange = new EventEmitter<string>();
  @Input() sort = 'newest';
  @Output() sortChange = new EventEmitter<string>();
  @Output() filters = new EventEmitter<void>();
}
