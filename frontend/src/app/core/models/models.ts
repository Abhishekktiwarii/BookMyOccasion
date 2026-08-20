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
}

export interface Quote {
  id: number;
  leadId: number;
  venueId: number;
  venueName: string;
  venueCity: string;
  venueImageUrl?: string;
  customerId: number;
  customerName: string;
  requirementId: number;
  eventType?: EventType;
  totalAmount: number;
  cateringIncluded: boolean;
  decorationIncluded: boolean;
  parkingIncluded: boolean;
  notes?: string;
  validUntil?: string;
  status: string;
  createdAt: string;
  eventDate?: string;
  guestCount?: number;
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
  bookingAmount: number;
  platformCommission: number;
  commissionRate: number;
  status: string;
  bookingDate: string;
  createdAt: string;
}

export interface AdminDashboard {
  totalVenues: number;
  totalCustomers: number;
  totalPartners: number;
  activeLeads: number;
  totalQuotes: number;
  totalBookings: number;
  totalGmv: number;
  platformRevenue: number;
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
