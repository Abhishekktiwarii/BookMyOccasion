import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminCustomer } from '../core/models/models';
import { MarketplaceService } from '../core/services/marketplace.service';
import { InrPipe } from '../shared/pipes/inr.pipe';

@Component({
  selector: 'app-admin-customers',
  standalone: true,
  imports: [FormsModule, RouterLink, InrPipe],
  template: `
    <section class="admin-page">
      <h1>Customers</h1>
      <input class="inline" [(ngModel)]="query" name="q" placeholder="Search name, email or phone" />
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Phone</th><th>Requirements</th>
              <th>Quotes</th><th>Bookings</th><th>Total booking value</th>
            </tr>
          </thead>
          <tbody>
            @for (item of filtered; track item.id) {
              <tr>
                <td><a [routerLink]="['/admin/customers', item.id]">{{ item.name }}</a></td>
                <td>{{ item.email }}</td>
                <td>{{ item.phone }}</td>
                <td>{{ item.requirementCount }}</td>
                <td>{{ item.quoteCount }}</td>
                <td>{{ item.bookingCount }}</td>
                <td>{{ item.totalBookingValue | inr }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class AdminCustomersComponent implements OnInit {
  rows: AdminCustomer[] = [];
  query = '';

  constructor(private marketplace: MarketplaceService) {}

  get filtered(): AdminCustomer[] {
    const q = this.query.trim().toLowerCase();
    return this.rows.filter(item => !q || [item.name, item.email, item.phone].some(v => (v || '').toLowerCase().includes(q)));
  }

  ngOnInit(): void {
    this.marketplace.adminCustomers().subscribe(res => this.rows = res.data || []);
  }
}
