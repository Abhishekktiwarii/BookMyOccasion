import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface PartnerStatusTab {
  id: string;
  label: string;
  count: number;
}

@Component({
  selector: 'app-partner-status-tabs',
  standalone: true,
  template: `
    <div class="pleads-tabs" role="tablist" [attr.aria-label]="label">
      @for (tab of tabs; track tab.id) {
        <button
          type="button"
          role="tab"
          [class.is-on]="active === tab.id"
          [attr.aria-selected]="active === tab.id"
          (click)="activeChange.emit(tab.id)"
        >
          {{ tab.label }} <em>{{ tab.count }}</em>
        </button>
      }
    </div>
  `
})
export class PartnerStatusTabsComponent {
  @Input() label = 'Status';
  @Input() tabs: PartnerStatusTab[] = [];
  @Input() active = 'all';
  @Output() activeChange = new EventEmitter<string>();
}
