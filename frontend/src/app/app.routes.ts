import { Routes } from '@angular/router';
import { guestGuard, roleGuard } from './core/guards/role.guard';
import { LandingComponent } from './landing/landing.component';
import { AuthPageComponent } from './auth/auth-page.component';
import { ForgotPasswordComponent } from './auth/forgot-password.component';
import { HomeComponent } from './customer/home.component';
import { RequirementFormComponent } from './customer/requirement-form.component';
import { RecommendationsComponent } from './customer/recommendations.component';
import { VenueDetailComponent } from './customer/venue-detail.component';
import { CompareComponent } from './customer/compare.component';
import { EnquiriesComponent } from './customer/enquiries.component';
import { EnquiryDetailComponent } from './customer/enquiry-detail.component';
import { QuotesComponent } from './customer/quotes.component';
import { QuoteDetailComponent } from './customer/quote-detail.component';
import { QuoteCompareComponent } from './customer/quote-compare.component';
import { RequestSentComponent } from './customer/request-sent.component';
import { BookingSummaryComponent } from './customer/booking-summary.component';
import { BookingPrepareComponent } from './customer/booking-prepare.component';
import { BookingDetailComponent } from './customer/booking-detail.component';
import { InvoiceComponent } from './customer/invoice.component';
import { BookingsComponent } from './customer/bookings.component';
import { VenueBrowseComponent } from './customer/venue-browse.component';
import { PartnerDashboardComponent } from './partner/partner-dashboard.component';
import { PartnerLeadsComponent } from './partner/partner-leads.component';
import { PartnerLeadDetailComponent } from './partner/partner-lead-detail.component';
import { PartnerQuotesComponent } from './partner/partner-quotes.component';
import { PartnerBookingsComponent } from './partner/partner-bookings.component';
import { PartnerWalletComponent } from './partner/partner-wallet.component';
import { PartnerVenueComponent } from './partner/partner-venue.component';
import { PartnerProfileComponent } from './partner/partner-profile.component';
import { AdminLayoutComponent } from './admin/admin-layout.component';
import { AdminDashboardComponent } from './admin/admin-dashboard.component';
import { AdminVenuesComponent } from './admin/admin-venues.component';
import { AdminCustomersComponent } from './admin/admin-customers.component';
import { AdminCustomerDetailComponent } from './admin/admin-customer-detail.component';
import { AdminLeadsComponent } from './admin/admin-leads.component';
import { AdminLeadDetailComponent } from './admin/admin-lead-detail.component';
import { AdminQuotesComponent } from './admin/admin-quotes.component';
import { AdminQuoteDetailComponent } from './admin/admin-quote-detail.component';
import { AdminBookingsComponent } from './admin/admin-bookings.component';
import { AdminBookingDetailComponent } from './admin/admin-booking-detail.component';
import { AdminFinanceComponent } from './admin/admin-finance.component';
import { AdminWalletsComponent } from './admin/admin-wallets.component';
import { AdminTransactionsComponent } from './admin/admin-transactions.component';
import { AdminTransactionDetailComponent } from './admin/admin-transaction-detail.component';
import { AdminReviewsComponent } from './admin/admin-reviews.component';
import { AdminReviewDetailComponent } from './admin/admin-review-detail.component';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: AuthPageComponent, canActivate: [guestGuard] },
  { path: 'signup', component: AuthPageComponent, canActivate: [guestGuard] },
  { path: 'forgot-password', component: ForgotPasswordComponent, canActivate: [guestGuard] },
  { path: 'home', component: HomeComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/home', redirectTo: 'home', pathMatch: 'full' },
  { path: 'find-venue', component: RequirementFormComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'recommendations/:id', component: RecommendationsComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'venues', component: VenueBrowseComponent },
  { path: 'venues/:id', component: VenueDetailComponent },
  { path: 'customer/venues/:id', redirectTo: 'venues/:id', pathMatch: 'full' },
  { path: 'compare', component: CompareComponent },
  { path: 'enquiries', redirectTo: 'customer/enquiries', pathMatch: 'full' },
  { path: 'customer/enquiries', component: EnquiriesComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/enquiries/:id', component: EnquiryDetailComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/request-sent/:id', component: RequestSentComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'quotes', redirectTo: 'customer/quotes', pathMatch: 'full' },
  { path: 'customer/quotes/compare', component: QuoteCompareComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/quotes/:id', component: QuoteDetailComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/quotes', component: QuotesComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/booking-summary/:quoteId', component: BookingSummaryComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/booking/:quoteId', component: BookingPrepareComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/bookings', component: BookingsComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/profile', component: PartnerProfileComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/bookings/:id', component: BookingDetailComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/invoices/:id', component: InvoiceComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'booking/:id', redirectTo: 'customer/bookings/:id', pathMatch: 'full' },
  { path: 'bookings', redirectTo: 'customer/bookings', pathMatch: 'full' },
  { path: 'partner', redirectTo: 'partner/dashboard', pathMatch: 'full' },
  { path: 'partner/dashboard', component: PartnerDashboardComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'venue/home', redirectTo: 'partner', pathMatch: 'full' },
  { path: 'partner/leads', component: PartnerLeadsComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'partner/leads/:id', component: PartnerLeadDetailComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'partner/quotes', component: PartnerQuotesComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'partner/bookings', component: PartnerBookingsComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'partner/wallet', component: PartnerWalletComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'partner/venue', component: PartnerVenueComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'partner/profile', component: PartnerProfileComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'venue/profile', redirectTo: 'partner/profile', pathMatch: 'full' },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [roleGuard(['ADMIN'])],
    children: [
      { path: '', component: AdminDashboardComponent },
      { path: 'home', redirectTo: '', pathMatch: 'full' },
      { path: 'venues', component: AdminVenuesComponent },
      { path: 'customers', component: AdminCustomersComponent },
      { path: 'customers/:id', component: AdminCustomerDetailComponent },
      { path: 'leads', component: AdminLeadsComponent },
      { path: 'leads/:id', component: AdminLeadDetailComponent },
      { path: 'quotes', component: AdminQuotesComponent },
      { path: 'quotes/:id', component: AdminQuoteDetailComponent },
      { path: 'bookings', component: AdminBookingsComponent },
      { path: 'bookings/:id', component: AdminBookingDetailComponent },
      { path: 'finance', component: AdminFinanceComponent },
      { path: 'wallets', component: AdminWalletsComponent },
      { path: 'transactions', component: AdminTransactionsComponent },
      { path: 'transactions/:id', component: AdminTransactionDetailComponent },
      { path: 'reviews', component: AdminReviewsComponent },
      { path: 'reviews/:id', component: AdminReviewDetailComponent },
      { path: 'profile', component: PartnerProfileComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];
