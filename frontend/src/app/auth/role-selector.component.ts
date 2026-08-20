import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Role, ROLE_LABELS } from '../core/models/models';

@Component({
  selector: 'app-role-selector',
  standalone: true,
  template: `
    <div class="role-select" [class.open]="open">
      <span class="role-select__label">Continue as</span>
      <button type="button" class="role-select__btn" (click)="open = !open">
        {{ labels[role] }}
        <span aria-hidden="true">▾</span>
      </button>
      @if (open) {
        <ul class="role-select__menu">
          @for (option of roles; track option) {
            <li>
              <button type="button" [class.active]="option === role" (click)="choose(option)">
                {{ labels[option] }}
              </button>
            </li>
          }
        </ul>
      }
    </div>
  `
})
export class RoleSelectorComponent {
  @Input() role: Role = 'CUSTOMER';
  @Output() roleChange = new EventEmitter<Role>();

  open = false;
  roles: Role[] = ['CUSTOMER', 'VENUE_PARTNER', 'ADMIN'];
  labels = ROLE_LABELS;

  choose(role: Role): void {
    this.open = false;
    this.roleChange.emit(role);
  }
}
