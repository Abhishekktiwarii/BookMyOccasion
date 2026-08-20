import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div>
        <strong>Manch</strong>
        <p class="muted">A premium marketplace for discovering and booking exceptional venues.</p>
      </div>
      <nav class="footer__links">
        <a routerLink="/venues">Explore</a>
        <a routerLink="/signup" [queryParams]="{ role: 'VENUE_PARTNER' }">For Venues</a>
        <a routerLink="/" fragment="about">About</a>
        <a href="mailto:hello@manch.live">Contact</a>
        <a routerLink="/" fragment="legal">Privacy</a>
        <a routerLink="/" fragment="legal">Terms</a>
        <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
        <a href="https://linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a>
      </nav>
      <p class="muted">© {{ year }} Manch.</p>
    </footer>
  `
})
export class FooterComponent {
  year = new Date().getFullYear();
}
