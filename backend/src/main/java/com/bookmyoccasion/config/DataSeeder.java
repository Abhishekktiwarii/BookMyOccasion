package com.bookmyoccasion.config;

import com.bookmyoccasion.entity.Booking;
import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Lead;
import com.bookmyoccasion.entity.Quote;
import com.bookmyoccasion.entity.Review;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.entity.VenueFacility;
import com.bookmyoccasion.entity.VenueImage;
import com.bookmyoccasion.enums.BookingStatus;
import com.bookmyoccasion.enums.EventType;
import com.bookmyoccasion.enums.LeadStatus;
import com.bookmyoccasion.enums.QuoteStatus;
import com.bookmyoccasion.enums.RequirementStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.enums.VenueType;
import com.bookmyoccasion.repository.BookingRepository;
import com.bookmyoccasion.repository.EventRequirementRepository;
import com.bookmyoccasion.repository.LeadRepository;
import com.bookmyoccasion.repository.QuoteRepository;
import com.bookmyoccasion.repository.ReviewRepository;
import com.bookmyoccasion.repository.UserRepository;
import com.bookmyoccasion.repository.VenueRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final BigDecimal COMMISSION = new BigDecimal("0.07");

    private static final String[] PHOTOS = {
            "https://images.unsplash.com/photo-1519167758481-83f29da8c12f?auto=format&fit=crop&w=1400&q=80",
            "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1400&q=80",
            "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80",
            "https://images.unsplash.com/photo-1478146896981-b80fe57a16a7?auto=format&fit=crop&w=1400&q=80",
            "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80",
            "https://images.unsplash.com/photo-1505235271078-17ca98a3260d?auto=format&fit=crop&w=1400&q=80",
            "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=80",
            "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1400&q=80",
            "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=80",
            "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80",
            "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=80",
            "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=80"
    };

    private final UserRepository userRepository;
    private final VenueRepository venueRepository;
    private final ReviewRepository reviewRepository;
    private final EventRequirementRepository requirementRepository;
    private final LeadRepository leadRepository;
    private final QuoteRepository quoteRepository;
    private final BookingRepository bookingRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.demo.password:Manch@2026}")
    private String demoPassword;

    public DataSeeder(
            UserRepository userRepository,
            VenueRepository venueRepository,
            ReviewRepository reviewRepository,
            EventRequirementRepository requirementRepository,
            LeadRepository leadRepository,
            QuoteRepository quoteRepository,
            BookingRepository bookingRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.venueRepository = venueRepository;
        this.reviewRepository = reviewRepository;
        this.requirementRepository = requirementRepository;
        this.leadRepository = leadRepository;
        this.quoteRepository = quoteRepository;
        this.bookingRepository = bookingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            backfillPasswords();
            log.info("Seed data already present — skipping");
            return;
        }

        User admin = user("BookMyOccasion Admin", "admin@bookmyoccasion.com", "9876543210", Role.ADMIN);
        User partner = user("Arjun Deshpande", "partner@bookmyoccasion.com", "9876543211", Role.VENUE_PARTNER);
        User customer = user("Priya Sharma", "customer@bookmyoccasion.com", "9876543212", Role.CUSTOMER);
        User partner2 = user("Meera Kapoor", "meera.venues@bookmyoccasion.com", "9876543213", Role.VENUE_PARTNER);
        User partner3 = user("Rohan Iyer", "rohan.venues@bookmyoccasion.com", "9876543214", Role.VENUE_PARTNER);
        User c2 = user("Rahul Mehta", "rahul@bookmyoccasion.com", "9876543215", Role.CUSTOMER);
        User c3 = user("Ananya Joshi", "ananya@bookmyoccasion.com", "9876543216", Role.CUSTOMER);
        User c4 = user("Vikram Singh", "vikram@bookmyoccasion.com", "9876543217", Role.CUSTOMER);

        List<String> luxury = List.of("Parking", "Catering", "AC", "Decoration", "Rooms", "DJ", "Outdoor Space");
        List<String> classic = List.of("Parking", "Catering", "AC", "Decoration", "DJ");
        List<String> outdoor = List.of("Parking", "Catering", "Decoration", "DJ", "Outdoor Space");
        List<String> corporate = List.of("Parking", "Catering", "AC", "Rooms");
        List<String> intimate = List.of("Parking", "AC", "Decoration", "Catering");

        Venue royal = venue(partner, "Royal Orchid Banquets", "A grand banquet destination in Koregaon Park with crystal chandeliers, a palatial lobby and dedicated wedding planners.",
                "Pune", "Koregaon Park", "North Main Road, Koregaon Park, Pune", 18.5362, 73.8938,
                200, 800, 450000, 1200000, 4.8, 186, VenueType.BANQUET_HALL, true, luxury,
                "Silver · Gold · Platinum wedding packages. In-house catering from ₹1,800 per plate.");
        Venue grand = venue(partner, "Grand Palace", "Heritage-inspired palace lawns with a marble courtyard, perfect for destination-style weddings in the city.",
                "Pune", "Kalyani Nagar", "Kalyani Nagar, Pune", 18.5480, 73.9010,
                300, 1200, 550000, 1600000, 4.7, 142, VenueType.PALACE, true, luxury,
                "Courtyard ceremony + ballroom reception packages.");
        Venue garden = venue(partner, "Celebration Garden", "Lush garden venue with fairy lights, a stage lawn and monsoon-ready indoor backup hall.",
                "Pune", "Baner", "Baner Road, Pune", 18.5590, 73.7868,
                150, 600, 280000, 750000, 4.6, 98, VenueType.GARDEN, true, outdoor,
                "Garden evening package and indoor monsoon package.");
        venue(partner, "The Pinnacle Ballroom", "Five-star hotel ballroom with pillar-less interiors and skyline views of the city.",
                "Pune", "Viman Nagar", "Viman Nagar, Pune", 18.5679, 73.9143,
                180, 500, 400000, 980000, 4.9, 210, VenueType.HOTEL, true, luxury,
                "Weekend wedding buyout and weekday corporate rates.");
        venue(partner, "Shivaji Lawns", "Sprawling lawns with a royal entrance, popular for Maharashtrian weddings and receptions.",
                "Pune", "Hadapsar", "Hadapsar, Pune", 18.5089, 73.9260,
                400, 1500, 350000, 900000, 4.4, 76, VenueType.LAWN, true, outdoor,
                "Full-day lawn takeover with catering kitchen.");
        venue(partner, "Oakwood Convention", "Modern convention centre built for conferences, product launches and large corporate dinners.",
                "Pune", "Hinjewadi", "Hinjewadi Phase 1, Pune", 18.5912, 73.7389,
                120, 900, 180000, 650000, 4.5, 64, VenueType.CONVENTION_CENTRE, true, corporate,
                "Half-day and full-day conference packages.");
        venue(partner, "Riverstone Farmhouse", "A secluded farmhouse estate for intimate celebrations with rooms for the family.",
                "Pune", "Pirangut", "Pirangut, Pune", 18.5096, 73.6790,
                80, 350, 220000, 580000, 4.3, 41, VenueType.FARMHOUSE, true, outdoor,
                "Overnight stay package for 12 rooms.");
        venue(partner, "Magenta Hall", "Stylish banquet with blush interiors, ideal for engagements and cocktail nights.",
                "Pune", "Kothrud", "Kothrud, Pune", 18.5074, 73.8077,
                80, 280, 150000, 420000, 4.2, 55, VenueType.BANQUET_HALL, true, classic,
                "Engagement and sangeet packages.");
        venue(partner, "Horizon Rooftop", "Rooftop party venue with DJ console, lounge seating and city lights.",
                "Pune", "Wakad", "Wakad, Pune", 18.5992, 73.7625,
                60, 220, 90000, 280000, 4.1, 38, VenueType.HOTEL, false, List.of("Parking", "DJ", "AC", "Catering"),
                "Birthday and cocktail packages.");
        venue(partner, "Lotus Courtyard", "White-theme courtyard banquet loved for destination-style South Indian weddings.",
                "Pune", "Aundh", "Aundh, Pune", 18.5580, 73.8073,
                200, 700, 320000, 860000, 4.6, 88, VenueType.BANQUET_HALL, true, luxury,
                "Mandap + reception combo.");
        venue(partner, "Magarpatta Pavilion", "Contemporary banquet inside Magarpatta City with easy parking and hotel rooms nearby.",
                "Pune", "Magarpatta", "Magarpatta City, Pune", 18.5167, 73.9270,
                160, 520, 240000, 640000, 4.4, 45, VenueType.BANQUET_HALL, true, classic,
                "Weekday corporate and weekend wedding rates.");

        venue(partner2, "Saffron Pavilion", "Premium banquet on FC Road with valet, bridal suites and in-house décor team.",
                "Pune", "Shivajinagar", "FC Road, Pune", 18.5308, 73.8470,
                180, 550, 300000, 780000, 4.5, 70, VenueType.BANQUET_HALL, true, classic,
                "All-inclusive wedding weekend.");
        venue(partner2, "Emerald Greens", "Golf-view lawns for elegant outdoor receptions.",
                "Pune", "Lohegaon", "Lohegaon, Pune", 18.5793, 73.9089,
                250, 800, 260000, 720000, 4.4, 52, VenueType.LAWN, true, outdoor,
                "Sunset lawn package.");
        venue(partner2, "The Maratha Club", "Club-style venue with indoor hall, poolside cocktails and rooms.",
                "Pune", "Camp", "Camp, Pune", 18.5126, 73.8786,
                100, 400, 200000, 540000, 4.3, 47, VenueType.HOTEL, true, luxury,
                "Club wedding membership rates.");
        venue(partner2, "Blossom Banquets", "Budget-friendly family banquet with reliable catering.",
                "Pune", "Pimple Saudagar", "Pimple Saudagar, Pune", 18.5987, 73.7987,
                100, 350, 120000, 320000, 4.0, 33, VenueType.BANQUET_HALL, false, intimate,
                "Birthday and anniversary packages.");
        venue(partner2, "Nivaas Resort & Lawns", "Hill-facing resort 40 minutes from the city, made for destination micro-weddings.",
                "Pune", "Lavasa Road", "Mulshi Road, Pune", 18.4690, 73.5070,
                80, 400, 350000, 950000, 4.7, 61, VenueType.RESORT, true, luxury,
                "Two-night destination wedding.");

        venue(partner3, "The Grand Hyatt Ballroom", "Iconic hotel ballroom for luxury weddings and award nights.",
                "Mumbai", "Bandra Kurla", "BKC, Mumbai", 19.0670, 72.8690,
                250, 900, 800000, 2500000, 4.9, 320, VenueType.HOTEL, true, luxury,
                "Hotel buyout available on request.");
        venue(partner3, "Sea Pearl Banquets", "Coastal banquet with sea-facing sit-down dinners.",
                "Mumbai", "Juhu", "Juhu Tara Road, Mumbai", 19.1076, 72.8263,
                150, 450, 500000, 1400000, 4.6, 110, VenueType.BANQUET_HALL, true, classic,
                "Juhu evening reception package.");
        venue(partner3, "Gateway Convention", "Large-format convention space in Lower Parel.",
                "Mumbai", "Lower Parel", "Lower Parel, Mumbai", 18.9936, 72.8301,
                300, 2000, 400000, 1800000, 4.4, 90, VenueType.CONVENTION_CENTRE, true, corporate,
                "Exhibition + conference combo.");
        venue(partner3, "Palm Grove Lawns", "Open lawns in the western suburbs for festive baraats.",
                "Mumbai", "Goregaon", "Film City Road, Mumbai", 19.1626, 72.8673,
                400, 1800, 450000, 1300000, 4.2, 58, VenueType.LAWN, true, outdoor,
                "Full-day lawn + indoor backup.");
        venue(partner3, "Indigo House", "Boutique heritage bungalow for intimate gatherings.",
                "Mumbai", "Colaba", "Colaba, Mumbai", 18.9067, 72.8147,
                40, 140, 180000, 480000, 4.8, 44, VenueType.PALACE, true, intimate,
                "House takeover for 8 hours.");

        venue(partner3, "Royal Gardens Bengaluru", "Palace lawns in Whitefield for South Indian destination weddings.",
                "Bengaluru", "Whitefield", "Whitefield, Bengaluru", 12.9698, 77.7499,
                300, 1000, 400000, 1100000, 4.7, 130, VenueType.GARDEN, true, luxury,
                "Mandap + reception + rooms.");
        venue(partner3, "TechHub Convention", "Corporate-first venue near Outer Ring Road.",
                "Bengaluru", "Bellandur", "Bellandur, Bengaluru", 12.9255, 77.6768,
                150, 800, 200000, 700000, 4.4, 72, VenueType.CONVENTION_CENTRE, true, corporate,
                "AGM and offsite packages.");
        venue(partner3, "Amber Farm Estate", "Rustic farm estate for boho weddings.",
                "Bengaluru", "Kanakapura", "Kanakapura Road, Bengaluru", 12.8010, 77.4870,
                100, 500, 250000, 680000, 4.5, 49, VenueType.FARMHOUSE, true, outdoor,
                "Weekend farm buyout.");
        venue(partner2, "Lakeview Pavilion", "Lakeside pavilion for sunset ceremonies.",
                "Bengaluru", "Hebbal", "Hebbal, Bengaluru", 13.0359, 77.5970,
                120, 400, 280000, 720000, 4.6, 57, VenueType.RESORT, true, outdoor,
                "Sunset ceremony package.");

        venue(partner2, "Qutub Banquet House", "Regal banquet near South Delhi, known for sangeet nights.",
                "Delhi", "Saket", "Saket, New Delhi", 28.5245, 77.2066,
                200, 700, 450000, 1300000, 4.6, 101, VenueType.BANQUET_HALL, true, luxury,
                "Sangeet + wedding combo.");
        venue(partner2, "Imperial Lawns Delhi", "Expansive lawns with a palatial facade.",
                "Delhi", "Chattarpur", "Chattarpur, New Delhi", 28.4950, 77.1850,
                400, 2000, 600000, 2000000, 4.7, 155, VenueType.LAWN, true, luxury,
                "Destination-style Delhi wedding.");
        venue(partner2, "Connaught Conference Club", "Central Delhi venue for board meetings and cocktail evenings.",
                "Delhi", "Connaught Place", "Connaught Place, New Delhi", 28.6304, 77.2177,
                40, 250, 150000, 500000, 4.3, 40, VenueType.HOTEL, true, corporate,
                "Weekday corporate package.");

        venue(partner, "Charminar Courtyard", "Nawabi courtyard venue for Hyderabadi celebrations.",
                "Hyderabad", "Banjara Hills", "Banjara Hills, Hyderabad", 17.4156, 78.4347,
                180, 650, 300000, 880000, 4.5, 83, VenueType.PALACE, true, classic,
                "Nawabi feast package.");
        venue(partner, "HITEC Convention Hyderabad", "Large convention floor for expos and conferences.",
                "Hyderabad", "HITEC City", "HITEC City, Hyderabad", 17.4435, 78.3772,
                200, 1500, 220000, 900000, 4.4, 66, VenueType.CONVENTION_CENTRE, true, corporate,
                "Expo + plenary halls.");
        venue(partner3, "Golconda Greens", "Garden resort with Deccan views.",
                "Hyderabad", "Gandipet", "Gandipet, Hyderabad", 17.3795, 78.3230,
                150, 700, 280000, 760000, 4.6, 59, VenueType.GARDEN, true, outdoor,
                "Garden wedding with rooms.");
        venue(partner, "Jubilee Banquets", "Reliable family banquet in Secunderabad.",
                "Hyderabad", "Secunderabad", "Secunderabad, Hyderabad", 17.4399, 78.4983,
                100, 400, 140000, 380000, 4.1, 36, VenueType.BANQUET_HALL, false, intimate,
                "Birthday and engagement packages.");

        review(customer, royal, 5, "The team understood our wedding brief immediately. Lighting and catering were outstanding.");
        review(c2, royal, 5, "Best banquet we visited in Pune. Verified listing on BookMyOccasion saved us weeks of hunting.");
        review(c3, grand, 4, "Palace-like setting. Quotes were transparent and close to the listed range.");
        review(customer, garden, 5, "The lawn looked magical in the evening. Parking was ample for our guests.");
        review(c4, royal, 4, "Slightly premium priced, but the finish justified it.");

        EventRequirement req1 = requirement(c2, EventType.WEDDING, "Pune", LocalDate.now().minusDays(40), 480, 500000, 900000,
                "Classy wedding with parking and catering", List.of("Parking", "Catering", "AC"), RequirementStatus.BOOKED);
        EventRequirement req2 = requirement(c3, EventType.CORPORATE, "Pune", LocalDate.now().minusDays(20), 220, 200000, 500000,
                "Annual offsite dinner", List.of("Parking", "AC", "Catering"), RequirementStatus.BOOKED);
        EventRequirement req3 = requirement(c4, EventType.WEDDING, "Mumbai", LocalDate.now().minusDays(12), 350, 700000, 1400000,
                "Sea-facing reception", List.of("Parking", "Catering", "Decoration"), RequirementStatus.BOOKED);
        EventRequirement req4 = requirement(c2, EventType.ENGAGEMENT, "Pune", LocalDate.now().plusDays(25), 140, 120000, 300000,
                "Intimate engagement", List.of("Decoration", "AC"), RequirementStatus.QUOTES_REQUESTED);
        EventRequirement open = requirement(customer, EventType.WEDDING, "Pune", LocalDate.now().plusDays(90), 500, 400000, 800000,
                "Need a classy wedding venue in Pune for around 500 people under 8 lakh with parking and catering.",
                List.of("Parking", "Catering"), RequirementStatus.MATCHED);

        Lead l1 = lead(req1, royal, LeadStatus.QUOTED);
        Lead l2 = lead(req1, grand, LeadStatus.QUOTED);
        Lead l3 = lead(req2, venueRepository.findAll().stream().filter(v -> v.getName().equals("Oakwood Convention")).findFirst().orElse(royal), LeadStatus.QUOTED);
        Lead l4 = lead(req3, venueRepository.findAll().stream().filter(v -> v.getName().equals("Sea Pearl Banquets")).findFirst().orElse(grand), LeadStatus.QUOTED);
        Lead l5 = lead(req4, venueRepository.findAll().stream().filter(v -> v.getName().equals("Magenta Hall")).findFirst().orElse(garden), LeadStatus.QUOTED);
        lead(req4, garden, LeadStatus.SENT);
        lead(open, royal, LeadStatus.SENT);
        lead(open, grand, LeadStatus.VIEWED);

        Quote q1 = quote(l1, royal, c2, 620000, true, true, true, "Includes mandap, 2 meals and valet.", QuoteStatus.ACCEPTED);
        quote(l2, grand, c2, 780000, true, false, true, "Decoration extra at ₹1.2L.", QuoteStatus.REJECTED);
        Quote q3 = quote(l3, l3.getVenue(), c3, 310000, true, false, true, "AV included.", QuoteStatus.ACCEPTED);
        Quote q4 = quote(l4, l4.getVenue(), c4, 980000, true, true, true, "Sea-facing sit-down for 350.", QuoteStatus.ACCEPTED);
        quote(l5, l5.getVenue(), c2, 210000, true, true, true, "Valid for 10 days.", QuoteStatus.SENT);

        booking(c2, royal, q1, req1, 620000);
        booking(c3, q3.getVenue(), q3, req2, 310000);
        booking(c4, q4.getVenue(), q4, req3, 980000);

        historicBooking(c2, "Celebration Garden", EventType.ANNIVERSARY, 180, 180000);
        historicBooking(c3, "The Pinnacle Ballroom", EventType.WEDDING, 420, 860000);
        historicBooking(c4, "The Grand Hyatt Ballroom", EventType.WEDDING, 600, 1850000);
        historicBooking(c2, "Royal Gardens Bengaluru", EventType.WEDDING, 380, 920000);
        historicBooking(c3, "Imperial Lawns Delhi", EventType.WEDDING, 700, 1450000);
        historicBooking(c4, "Charminar Courtyard", EventType.WEDDING, 280, 540000);

        log.info("Seeded Manch demo data. Login with customer@ / partner@ / admin@bookmyoccasion.com");
    }

    private void backfillPasswords() {
        String hash = passwordEncoder.encode(demoPassword);
        List<User> missing = userRepository.findByPasswordHashIsNull();
        for (User user : missing) {
            user.setPasswordHash(hash);
        }
        if (!missing.isEmpty()) {
            userRepository.saveAll(missing);
            log.info("Backfilled password hashes for {} existing users", missing.size());
        }
    }

    private User user(String name, String email, String phone, Role role) {
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPhone(phone);
        user.setRole(role);
        user.setPasswordHash(passwordEncoder.encode(demoPassword));
        return userRepository.save(user);
    }

    private Venue venue(User owner, String name, String description, String city, String area, String address,
                        double lat, double lng, int minCap, int maxCap, int minPrice, int maxPrice,
                        double rating, int reviews, VenueType type, boolean verified, List<String> facilities, String packages) {
        Venue venue = new Venue();
        venue.setOwner(owner);
        venue.setName(name);
        venue.setDescription(description);
        venue.setCity(city);
        venue.setArea(area);
        venue.setAddress(address);
        venue.setLatitude(lat);
        venue.setLongitude(lng);
        venue.setMinCapacity(minCap);
        venue.setMaxCapacity(maxCap);
        venue.setMinPrice(BigDecimal.valueOf(minPrice));
        venue.setMaxPrice(BigDecimal.valueOf(maxPrice));
        venue.setRating(BigDecimal.valueOf(rating).setScale(2, RoundingMode.HALF_UP));
        venue.setReviewCount(reviews);
        venue.setVenueType(type);
        venue.setVerified(verified);
        venue.setPackagesNotes(packages);
        int start = Math.abs(name.hashCode()) % PHOTOS.length;
        for (int i = 0; i < 3; i++) {
            VenueImage image = new VenueImage();
            image.setVenue(venue);
            image.setImageUrl(PHOTOS[(start + i) % PHOTOS.length]);
            image.setPrimary(i == 0);
            venue.getImages().add(image);
        }
        for (String facilityName : facilities) {
            VenueFacility facility = new VenueFacility();
            facility.setVenue(venue);
            facility.setFacilityName(facilityName);
            venue.getFacilities().add(facility);
        }
        return venueRepository.save(venue);
    }

    private void review(User customer, Venue venue, int rating, String comment) {
        Review review = new Review();
        review.setCustomer(customer);
        review.setVenue(venue);
        review.setRating(rating);
        review.setComment(comment);
        reviewRepository.save(review);
    }

    private EventRequirement requirement(User customer, EventType type, String city, LocalDate date, int guests,
                                         int min, int max, String notes, List<String> facilities, RequirementStatus status) {
        EventRequirement requirement = new EventRequirement();
        requirement.setCustomer(customer);
        requirement.setEventType(type);
        requirement.setCity(city);
        requirement.setEventDate(date);
        requirement.setGuestCount(guests);
        requirement.setMinBudget(BigDecimal.valueOf(min));
        requirement.setMaxBudget(BigDecimal.valueOf(max));
        requirement.setRequirements(notes);
        requirement.setFacilities(facilities);
        requirement.setStatus(status);
        return requirementRepository.save(requirement);
    }

    private Lead lead(EventRequirement requirement, Venue venue, LeadStatus status) {
        if (leadRepository.existsByRequirement_IdAndVenue_Id(requirement.getId(), venue.getId())) {
            return leadRepository.findByRequirement_IdOrderByCreatedAtDesc(requirement.getId()).stream()
                    .filter(item -> item.getVenue().getId().equals(venue.getId()))
                    .findFirst()
                    .orElseThrow();
        }
        Lead lead = new Lead();
        lead.setRequirement(requirement);
        lead.setVenue(venue);
        lead.setStatus(status);
        return leadRepository.save(lead);
    }

    private Quote quote(Lead lead, Venue venue, User customer, int amount, boolean catering, boolean decoration,
                        boolean parking, String notes, QuoteStatus status) {
        Quote quote = new Quote();
        quote.setLead(lead);
        quote.setVenue(venue);
        quote.setCustomer(customer);
        quote.setTotalAmount(BigDecimal.valueOf(amount));
        quote.setCateringIncluded(catering);
        quote.setDecorationIncluded(decoration);
        quote.setParkingIncluded(parking);
        quote.setNotes(notes);
        quote.setValidUntil(LocalDate.now().plusDays(12));
        quote.setStatus(status);
        return quoteRepository.save(quote);
    }

    private void historicBooking(User customer, String venueName, EventType type, int guests, int amount) {
        Venue venue = venueRepository.findAll().stream()
                .filter(item -> item.getName().equals(venueName))
                .findFirst()
                .orElseThrow();
        EventRequirement req = requirement(
                customer, type, venue.getCity(), LocalDate.now().minusDays(18), guests,
                Math.max(50000, amount - 80000), amount + 80000,
                "Seeded historic booking", List.of("Parking", "Catering"), RequirementStatus.BOOKED);
        Lead historicLead = lead(req, venue, LeadStatus.QUOTED);
        Quote historicQuote = quote(historicLead, venue, customer, amount, true, true, true, "Historic quote", QuoteStatus.ACCEPTED);
        booking(customer, venue, historicQuote, req, amount);
    }

    private void booking(User customer, Venue venue, Quote quote, EventRequirement requirement, int amount) {
        Booking booking = new Booking();
        booking.setCustomer(customer);
        booking.setVenue(venue);
        booking.setQuote(quote);
        booking.setEventRequirement(requirement);
        booking.setBookingAmount(BigDecimal.valueOf(amount));
        booking.setPlatformCommission(BigDecimal.valueOf(amount).multiply(COMMISSION).setScale(2, RoundingMode.HALF_UP));
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setBookingDate(requirement.getEventDate());
        bookingRepository.save(booking);
    }
}
