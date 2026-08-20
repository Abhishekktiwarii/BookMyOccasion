import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Role } from '../core/models/models';
import { RoleSelectorComponent } from './role-selector.component';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterLink, RoleSelectorComponent],
  host: { class: 'auth-layout-host' },
  template: `
    <section class="auth-shell" [attr.data-role]="role">
      <div class="auth-visual" [style.backgroundImage]="'url(' + visual.image + ')'">
        <div class="auth-visual__veil"></div>
        <a routerLink="/" class="auth-brand">Manch</a>
        <div class="auth-visual__copy">
          <p class="eyebrow">{{ visual.eyebrow }}</p>
          <h2>{{ visual.headline }}</h2>
          <p>{{ visual.support }}</p>
        </div>
      </div>
      <div class="auth-panel">
        <div class="auth-panel__top">
          <a routerLink="/" class="auth-brand auth-brand--ink">Manch</a>
          <app-role-selector [role]="role" (roleChange)="onRole($event)" />
        </div>
        <div class="auth-panel__body">
          <ng-content />
        </div>
      </div>
    </section>
  `
})
export class AuthLayoutComponent {
  @Input() role: Role = 'CUSTOMER';
  @Input() roleChange?: (role: Role) => void;

  get visual() {
    if (this.role === 'ADMIN') {
      return {
        image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80',
        eyebrow: 'Secure console',
        headline: 'Quiet control for a living marketplace.',
        support: 'Administration is reserved for the Manch team. Access is logged and role-bound.'
      };
    }
    if (this.role === 'VENUE_PARTNER') {
      return {
        image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=80',
        eyebrow: 'For venues',
        headline: 'Meet guests who are already looking for you.',
        support: 'Manage enquiries, quotes and bookings with the poise your property deserves.'
      };
    }
    return {
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80',
      eyebrow: 'For occasions',
      headline: 'The right room for a moment that matters.',
      support: 'Weddings, celebrations and gatherings — curated, compared and booked with care.'
    };
  }

  onRole(role: Role): void {
    this.roleChange?.(role);
  }
}
