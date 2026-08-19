import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="footer">
      <div>
        <strong>BookMyOccasion</strong>
        <p class="muted">Demand-driven venue marketplace for weddings, corporates and celebrations.</p>
      </div>
      <p class="muted">© {{ year }} BookMyOccasion. Built for a live marketplace demo.</p>
    </footer>
  `
})
export class FooterComponent {
  year = new Date().getFullYear();
}
