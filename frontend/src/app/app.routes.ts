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
import { RequestSentComponent } from './customer/request-sent.component';
import { BookingConfirmationComponent } from './customer/booking-confirmation.component';
import { BookingsComponent } from './customer/bookings.component';
import { VenueBrowseComponent } from './customer/venue-browse.component';
import { PartnerDashboardComponent } from './partner/partner-dashboard.component';
import { PartnerLeadsComponent } from './partner/partner-leads.component';
import { PartnerLeadDetailComponent } from './partner/partner-lead-detail.component';
import { PartnerQuotesComponent } from './partner/partner-quotes.component';
import { PartnerBookingsComponent } from './partner/partner-bookings.component';
import { PartnerVenueComponent } from './partner/partner-venue.component';
import { AdminDashboardComponent } from './admin/admin-dashboard.component';
import { AdminVenuesComponent } from './admin/admin-venues.component';
import { AdminTablesComponent } from './admin/admin-tables.component';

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
  { path: 'compare', component: CompareComponent },
  { path: 'enquiries', redirectTo: 'customer/enquiries', pathMatch: 'full' },
  { path: 'customer/enquiries', component: EnquiriesComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/enquiries/:id', component: EnquiryDetailComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'customer/request-sent/:id', component: RequestSentComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'quotes', redirectTo: 'customer/quotes', pathMatch: 'full' },
  { path: 'customer/quotes', component: QuotesComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'booking/:id', component: BookingConfirmationComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'bookings', component: BookingsComponent, canActivate: [roleGuard(['CUSTOMER', 'ADMIN'])] },
  { path: 'partner', redirectTo: 'partner/dashboard', pathMatch: 'full' },
  { path: 'partner/dashboard', component: PartnerDashboardComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'venue/home', redirectTo: 'partner', pathMatch: 'full' },
  { path: 'partner/leads', component: PartnerLeadsComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'partner/leads/:id', component: PartnerLeadDetailComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'partner/quotes', component: PartnerQuotesComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'partner/bookings', component: PartnerBookingsComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'partner/venue', component: PartnerVenueComponent, canActivate: [roleGuard(['VENUE_PARTNER', 'ADMIN'])] },
  { path: 'admin', component: AdminDashboardComponent, canActivate: [roleGuard(['ADMIN'])] },
  { path: 'admin/home', redirectTo: 'admin', pathMatch: 'full' },
  { path: 'admin/venues', component: AdminVenuesComponent, canActivate: [roleGuard(['ADMIN'])] },
  { path: 'admin/customers', component: AdminTablesComponent, canActivate: [roleGuard(['ADMIN'])] },
  { path: 'admin/leads', component: AdminTablesComponent, canActivate: [roleGuard(['ADMIN'])] },
  { path: 'admin/quotes', component: AdminTablesComponent, canActivate: [roleGuard(['ADMIN'])] },
  { path: 'admin/bookings', component: AdminTablesComponent, canActivate: [roleGuard(['ADMIN'])] },
  { path: '**', redirectTo: '' }
];
