import { Component, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { NavbarComponent } from './shared/components/navbar.component';
import { FooterComponent } from './shared/components/footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  template: `
    @if (!isAuthRoute() && !isLanding()) {
      <app-navbar />
    }
    <main [class.shell]="showShell()" [class.full-bleed]="!showShell()" [class.admin-bleed]="isAdmin()" [class.partner-shell]="isPartner()" [class.customer-shell]="isCustomer()">
      <router-outlet />
    </main>
    @if (showFooter()) {
      <app-footer />
    }
  `
})
export class AppComponent {
  readonly isAuthRoute = signal(false);
  readonly isLanding = signal(false);
  readonly isAdmin = signal(false);
  readonly isPartner = signal(false);
  readonly isCustomer = signal(false);

  constructor(router: Router) {
    this.sync(router.url);
    router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => this.sync(event.urlAfterRedirects));
  }

  showShell(): boolean {
    return !this.isAuthRoute() && !this.isLanding() && !this.isAdmin();
  }

  showFooter(): boolean {
    return !this.isAuthRoute() && !this.isLanding() && !this.isAdmin();
  }

  private sync(url: string): void {
    const path = url.split('?')[0];
    this.isAuthRoute.set(/^\/(login|signup|forgot-password)$/.test(path));
    this.isLanding.set(path === '/' || path === '');
    this.isAdmin.set(path === '/admin' || path.startsWith('/admin/'));
    this.isPartner.set(path === '/partner' || path.startsWith('/partner/'));
    this.isCustomer.set(!this.isAuthRoute() && !this.isLanding() && !this.isAdmin() && !this.isPartner());
    document.documentElement.classList.toggle('auth-lock', this.isAuthRoute());
    document.documentElement.classList.toggle('admin-lock', this.isAdmin());
    document.documentElement.classList.toggle('partner-lock', this.isPartner());
    document.documentElement.classList.toggle('customer-lock', this.isCustomer());
  }
}
