export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[] | null;
}

export type Role = 'CUSTOMER' | 'VENUE_PARTNER' | 'ADMIN';
export type EventType = 'WEDDING' | 'ENGAGEMENT' | 'BIRTHDAY' | 'CORPORATE' | 'CONFERENCE' | 'ANNIVERSARY' | 'PARTY' | 'OTHER';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
}

export interface VenueSummary {
  id: number;
  name: string;
  city: string;
  area: string;
  address: string;
  minCapacity: number;
  maxCapacity: number;
  minPrice: number;
  maxPrice: number;
  rating: number;
  reviewCount: number;
  venueType: string;
  verified: boolean;
  ownerName?: string;
  primaryImageUrl: string;
  facilities: string[];
  matchPercent?: number | null;
  matchScore?: number | null;
  matchingSummary?: string | null;
}

export interface VenueRecommendation {
  venueId: number;
  venueName: string;
  city: string;
  area: string;
  venueType: string;
  minCapacity: number;
  maxCapacity: number;
  minPrice: number;
  maxPrice: number;
  rating: number;
  reviewCount: number;
  primaryImage: string;
  facilities: string[];
  matchScore: number;
  matchingSummary: string;
  verified?: boolean;
}

export interface RecommendationPage {
  content: VenueRecommendation[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}

export interface Review {
  id: number;
  customerId: number;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedBooking?: boolean;
  hidden?: boolean;
  venueId?: number;
  venueName?: string;
}

export interface CustomerPhoto {
  id: number;
  venueId: number;
  imageUrl: string;
  caption?: string;
  customerName: string;
  eventDate?: string;
  createdAt: string;
  verifiedBooking?: boolean;
}

export interface ReviewableBooking {
  bookingId: number;
  venueId: number;
  venueName: string;
  eventDate: string;
  reviewed: boolean;
  photoCount: number;
}

export interface VenueRating {
  venueId: number;
  rating: number | null;
  reviewCount: number;
  fromReviews: boolean;
}

export interface VenueDetail extends VenueSummary {
  description: string;
  latitude?: number;
  longitude?: number;
  packagesNotes?: string;
  ownerId?: number;
  ownerName?: string;
  imageUrls: string[];
  reviews: Review[];
  customerPhotos?: CustomerPhoto[];
  matchingSummary?: string | null;
  topRated?: boolean;
  bestMatch?: boolean;
  bookableQuoteId?: number | null;
  reviewableBookings?: ReviewableBooking[];
}

export interface EventRequirement {
  id: number;
  customerId: number;
  customerName: string;
  eventType: EventType;
  city: string;
  eventDate: string;
  guestCount: number;
  minBudget: number;
  maxBudget: number;
  requirements?: string;
  facilities: string[];
  status: string;
  createdAt: string;
}

export interface CreateRequirement {
  eventType: EventType;
  city: string;
  eventDate: string;
  guestCount: number;
  minBudget: number;
  maxBudget: number;
  requirements?: string;
  facilities: string[];
}

export interface Lead {
  id: number;
  requirementId: number;
  venueId: number;
  venueName: string;
  venueCity: string;
  customerId?: number;
  customerName: string;
  eventType: EventType;
  city: string;
  eventDate: string;
  guestCount: number;
  minBudget: number;
  maxBudget: number;
  requirements?: string;
  facilities: string[];
  status: string;
  createdAt: string;
  quoted: boolean;
  preferred?: boolean;
  quoteId?: number;
  quoteStatus?: string;
}

export interface Quote {
  id: number;
  leadId: number;
  venueId: number;
  venueName: string;
  venueCity: string;
  venueArea?: string;
  venueAddress?: string;
  venueRating?: number;
  venueReviewCount?: number;
  venueImageUrl?: string;
  customerId: number;
  customerName: string;
  requirementId: number;
  eventType?: EventType;
  city?: string;
  minBudget?: number;
  maxBudget?: number;
  requirements?: string;
  facilities?: string[];
  totalAmount: number;
  cateringIncluded: boolean;
  decorationIncluded: boolean;
  parkingIncluded: boolean;
  notes?: string;
  validUntil?: string;
  status: string;
  selected?: boolean;
  expired?: boolean;
  bookable?: boolean;
  lifecycleStage?: string;
  createdAt: string;
  eventDate?: string;
  guestCount?: number;
}

export interface BookingSummary {
  quote: Quote;
  venue: {
    id: number;
    name: string;
    city: string;
    area: string;
    address?: string;
    rating?: number;
    reviewCount?: number;
    imageUrl?: string;
  };
  customer: { id: number; name: string };
  requirement: {
    id: number;
    eventType: EventType;
    city: string;
    eventDate: string;
    guestCount: number;
    minBudget: number;
    maxBudget: number;
    requirements?: string;
    facilities: string[];
  };
  bookingAmount: number;
  includedServices: { catering: boolean; decoration: boolean; parking: boolean };
  quoteValidity?: string;
  selected: boolean;
  status: string;
}

export interface Booking {
  id: number;
  customerId: number;
  customerName: string;
  venueId: number;
  venueName: string;
  venueCity: string;
  quoteId: number;
  eventRequirementId: number;
  eventType?: EventType;
  guestCount?: number;
  bookingAmount: number;
  totalVenueValue?: number;
  amountPaid?: number;
  balanceAmount?: number;
  platformCommission: number;
  manchCommission?: number;
  commissionRate: number;
  venueHeldAmount?: number;
  remainingDirectPayment?: number;
  paymentType?: 'BOOKING_AMOUNT' | 'FULL_PAYMENT';
  paymentTypeLabel?: string;
  status: string;
  settlementStatus?: string;
  bookingDate: string;
  createdAt: string;
  invoiceId?: number;
  invoiceNumber?: string;
  transactionReference?: string;
  reviewed?: boolean;
}

export interface Availability {
  available: boolean;
  venueId: number;
  venueName?: string;
  eventDate: string;
  message?: string;
}

export interface Payment {
  id: number;
  bookingId?: number;
  customerId: number;
  amount: number;
  paymentType: 'BOOKING_AMOUNT' | 'FULL_PAYMENT';
  status: string;
  transactionReference?: string;
  provider?: string;
  createdAt: string;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  bookingId: number;
  customerId: number;
  customerName: string;
  venueId: number;
  venueName: string;
  eventType?: EventType;
  eventDate?: string;
  guestCount?: number;
  totalAmount: number;
  amountPaid: number;
  balanceAmount: number;
  commission: number;
  paymentType: 'BOOKING_AMOUNT' | 'FULL_PAYMENT';
  paymentTypeLabel?: string;
  status: string;
  issuedAt: string;
}

export interface CheckoutResult {
  booking: Booking;
  payment: Payment;
  invoice: Invoice;
}

export interface WalletTransaction {
  id: number;
  venueId: number;
  venueName?: string;
  bookingId?: number;
  amount: number;
  transactionType: string;
  status: string;
  description?: string;
  reference?: string;
  createdAt: string;
}

export interface Wallet {
  availableBalance: number;
  heldBalance: number;
  totalEarned: number;
  totalWithdrawn: number;
  venues: { venueId: number; venueName: string; availableBalance: number; heldBalance: number; totalWithdrawn: number }[];
  recentTransactions: WalletTransaction[];
}

export interface AdminDashboard {
  totalVenues: number;
  totalCustomers: number;
  totalPartners: number;
  activeLeads: number;
  totalQuotes: number;
  totalBookings: number;
  venues?: number;
  customers?: number;
  quotes?: number;
  bookings?: number;
  totalGmv: number;
  gmv?: number;
  platformRevenue: number;
  manchRevenue?: number;
  customerPayments?: number;
  heldBalance?: number;
  releasedBalance?: number;
  availableBalance?: number;
  withdrawals?: number;
  insights?: AdminInsights;
  monthly?: AdminMonthPoint[];
  bookingStatusCounts?: { status: string; count: number }[];
}

export interface AdminInsights {
  mostActiveCity?: string | null;
  mostBookedVenue?: string | null;
  averageBookingValue?: number | null;
  averageQuoteValue?: number | null;
  leadToQuotePercent?: number | null;
  quoteToBookingPercent?: number | null;
  enoughData: boolean;
  message?: string | null;
}

export interface AdminMonthPoint {
  year: number;
  month: number;
  label: string;
  bookings: number;
  gmv: number;
  revenue: number;
}

export interface AdminCustomer {
  id: number;
  name: string;
  email: string;
  phone: string;
  requirementCount: number;
  quoteCount: number;
  bookingCount: number;
  totalBookingValue: number;
}

export interface AdminCustomerDetail {
  customer: AdminCustomer;
  requirements: EventRequirement[];
  quotes: Quote[];
  bookings: Booking[];
}

export interface AdminWalletOverview {
  heldBalance: number;
  availableBalance: number;
  releasedBalance: number;
  withdrawals: number;
  pendingSettlements: number;
  venues: {
    venueId: number;
    venueName: string;
    city: string;
    heldBalance: number;
    availableBalance: number;
    totalWithdrawn: number;
  }[];
}

export interface PartnerDashboard {
  totalLeads: number;
  pendingLeads: number;
  newLeads?: number;
  activeLeads?: number;
  quotesSent: number;
  bookings: number;
  estimatedRevenue: number;
  venueName: string;
  venueCount: number;
  recentLeads?: Lead[];
  availableBalance?: number;
  heldBalance?: number;
  totalEarned?: number;
}

export interface QuoteRequestResult {
  requirementId: number;
  eventType: EventType;
  city: string;
  eventDate: string;
  guestCount: number;
  minBudget: number;
  maxBudget: number;
  preferredVenueId?: number;
  leadCount: number;
  confirmationTitle: string;
  confirmationMessage: string;
  leads: Lead[];
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresAt: string;
  expiresIn: number;
  user: User;
}

export type VenueTypeName = 'BANQUET_HALL' | 'LAWN' | 'RESORT' | 'HOTEL' | 'FARMHOUSE' | 'PALACE' | 'GARDEN' | 'CONVENTION_CENTRE';

export const FACILITY_OPTIONS = ['Parking', 'Catering', 'AC', 'Decoration', 'Rooms', 'DJ', 'Outdoor Space'];
export const EVENT_TYPES: EventType[] = ['WEDDING', 'ENGAGEMENT', 'BIRTHDAY', 'CORPORATE', 'CONFERENCE', 'ANNIVERSARY', 'PARTY', 'OTHER'];
export const VENUE_TYPES: VenueTypeName[] = ['BANQUET_HALL', 'LAWN', 'RESORT', 'HOTEL', 'FARMHOUSE', 'PALACE', 'GARDEN', 'CONVENTION_CENTRE'];

export const ROLE_LABELS: Record<Role, string> = {
  CUSTOMER: 'Customer',
  VENUE_PARTNER: 'Venue Partner',
  ADMIN: 'Admin'
};

export const ROLE_HOME: Record<Role, string> = {
  CUSTOMER: '/home',
  VENUE_PARTNER: '/partner',
  ADMIN: '/admin'
};
