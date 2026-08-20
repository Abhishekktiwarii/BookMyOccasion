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
import jakarta.persistence.EntityManager;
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
    private static final BigDecimal COMMISSION = new BigDecimal("0.08");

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
    private final EntityManager entityManager;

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
            PasswordEncoder passwordEncoder,
            EntityManager entityManager
    ) {
        this.userRepository = userRepository;
        this.venueRepository = venueRepository;
        this.reviewRepository = reviewRepository;
        this.requirementRepository = requirementRepository;
        this.leadRepository = leadRepository;
        this.quoteRepository = quoteRepository;
        this.bookingRepository = bookingRepository;
        this.passwordEncoder = passwordEncoder;
        this.entityManager = entityManager;
    }

    @Override
    @Transactional
    public void run(String... args) {
        backfillLeadStatuses();
        backfillQuoteStatuses();
        if (userRepository.count() > 0) {
            backfillPasswords();
            int added = seedMissingPuneVenues();
            if (added > 0) {
                log.info("Topped up {} Pune venues. Total venues: {}", added, venueRepository.count());
            } else {
                log.info("Seed data already present — skipping full seed. Venues: {}", venueRepository.count());
            }
            syncRatingsFromReviews();
            return;
        }

        User admin = user("Manch Admin", "admin@bookmyoccasion.com", "9876543210", Role.ADMIN);
        User partner = user("Arjun Deshpande", "partner@bookmyoccasion.com", "9876543211", Role.VENUE_PARTNER);
        User customer = user("Priya Sharma", "customer@bookmyoccasion.com", "9876543212", Role.CUSTOMER);
        User partner2 = user("Meera Kapoor", "meera.venues@bookmyoccasion.com", "9876543213", Role.VENUE_PARTNER);
        User partner3 = user("Rohan Iyer", "rohan.venues@bookmyoccasion.com", "9876543214", Role.VENUE_PARTNER);
        User c2 = user("Rahul Mehta", "rahul@bookmyoccasion.com", "9876543215", Role.CUSTOMER);
        User c3 = user("Ananya Joshi", "ananya@bookmyoccasion.com", "9876543216", Role.CUSTOMER);
        User c4 = user("Vikram Singh", "vikram@bookmyoccasion.com", "9876543217", Role.CUSTOMER);

        List<Venue> created = seedPuneCatalogue(partner, partner2, partner3);
        Venue royal = byName(created, "Royal Orchid Banquets");
        Venue grand = byName(created, "Grand Palace Lawns");
        Venue garden = byName(created, "Celebration Garden");
        Venue magenta = byName(created, "Magenta Hall");
        Venue pinnacle = byName(created, "The Pinnacle Ballroom");
        Venue oakwood = byName(created, "Oakwood Convention");

        review(customer, royal, 5, "The team understood our wedding brief immediately. Lighting and catering were outstanding.");
        review(c2, royal, 5, "Best banquet we visited in Pune. Manch saved us weeks of hunting.");
        review(c3, grand, 4, "Palace-like setting. Quotes were transparent and close to the listed range.");
        review(customer, garden, 5, "The lawn looked magical in the evening. Parking was ample for our guests.");
        review(c4, royal, 4, "Slightly premium priced, but the finish justified it.");
        syncRatingsFromReviews();

        EventRequirement req1 = requirement(c2, EventType.WEDDING, "Pune", LocalDate.now().minusDays(40), 480, 500000, 900000,
                "Classy wedding with parking and catering", List.of("Parking", "Catering", "AC"), RequirementStatus.BOOKED);
        EventRequirement req2 = requirement(c3, EventType.CORPORATE, "Pune", LocalDate.now().minusDays(20), 220, 200000, 500000,
                "Annual offsite dinner", List.of("Parking", "AC", "Catering"), RequirementStatus.BOOKED);
        EventRequirement req3 = requirement(c4, EventType.WEDDING, "Pune", LocalDate.now().minusDays(12), 350, 700000, 1400000,
                "Grand reception in Kalyani Nagar", List.of("Parking", "Catering", "Decoration"), RequirementStatus.BOOKED);
        EventRequirement req4 = requirement(c2, EventType.ENGAGEMENT, "Pune", LocalDate.now().plusDays(25), 140, 120000, 300000,
                "Intimate engagement", List.of("Decoration", "AC"), RequirementStatus.QUOTES_REQUESTED);
        EventRequirement open = requirement(customer, EventType.WEDDING, "Pune", LocalDate.now().plusDays(90), 500, 400000, 800000,
                "Need a classy wedding venue in Pune for around 500 people under 8 lakh with parking and catering.",
                List.of("Parking", "Catering"), RequirementStatus.MATCHED);

        Lead l1 = lead(req1, royal, LeadStatus.QUOTE_SENT);
        Lead l2 = lead(req1, grand, LeadStatus.QUOTE_SENT);
        Lead l3 = lead(req2, oakwood, LeadStatus.QUOTE_SENT);
        Lead l4 = lead(req3, pinnacle, LeadStatus.QUOTE_SENT);
        Lead l5 = lead(req4, magenta, LeadStatus.QUOTE_SENT);
        lead(req4, garden, LeadStatus.NEW);
        lead(open, royal, LeadStatus.NEW);
        lead(open, grand, LeadStatus.VIEWED);

        Quote q1 = quote(l1, royal, c2, 620000, true, true, true, "Includes mandap, 2 meals and valet.", QuoteStatus.BOOKED);
        quote(l2, grand, c2, 780000, true, false, true, "Decoration extra at ₹1.2L.", QuoteStatus.REJECTED);
        Quote q3 = quote(l3, oakwood, c3, 310000, true, false, true, "AV included.", QuoteStatus.BOOKED);
        Quote q4 = quote(l4, pinnacle, c4, 980000, true, true, true, "Ballroom buyout for 350.", QuoteStatus.BOOKED);
        quote(l5, magenta, c2, 210000, true, true, true, "Valid for 10 days.", QuoteStatus.SENT);

        booking(c2, royal, q1, req1, 620000);
        booking(c3, oakwood, q3, req2, 310000);
        booking(c4, pinnacle, q4, req3, 980000);

        log.info("Seeded Manch demo data: {} Pune venues. Users: customer@ / partner@ / admin@bookmyoccasion.com", created.size());
    }

    private int seedMissingPuneVenues() {
        User partner = userRepository.findByEmailIgnoreCase("partner@bookmyoccasion.com")
                .or(() -> userRepository.findFirstByRole(Role.VENUE_PARTNER))
                .orElse(null);
        User partner2 = userRepository.findByEmailIgnoreCase("meera.venues@bookmyoccasion.com").orElse(partner);
        User partner3 = userRepository.findByEmailIgnoreCase("rohan.venues@bookmyoccasion.com").orElse(partner);
        if (partner == null) {
            return 0;
        }
        long before = venueRepository.count();
        seedPuneCatalogue(partner, partner2 != null ? partner2 : partner, partner3 != null ? partner3 : partner);
        return (int) (venueRepository.count() - before);
    }

    private List<Venue> seedPuneCatalogue(User partner, User partner2, User partner3) {
        List<String> luxury = List.of("Parking", "Catering", "AC", "Decoration", "Rooms", "DJ", "Outdoor Space");
        List<String> classic = List.of("Parking", "Catering", "AC", "Decoration", "DJ");
        List<String> outdoor = List.of("Parking", "Catering", "Decoration", "DJ", "Outdoor Space");
        List<String> corporate = List.of("Parking", "Catering", "AC", "Rooms");
        List<String> intimate = List.of("Parking", "AC", "Decoration", "Catering");

        return List.of(
                venue(partner, "Royal Orchid Banquets", "A grand banquet in Koregaon Park with crystal chandeliers and a palatial lobby.",
                        "Koregaon Park", "North Main Road, Koregaon Park, Pune", 18.5362, 73.8938,
                        200, 800, 450000, 1200000, 4.8, 186, VenueType.BANQUET_HALL, true, luxury),
                venue(partner, "Grand Palace Lawns", "Heritage-inspired palace lawns with a marble courtyard for destination-style weddings.",
                        "Kalyani Nagar", "Kalyani Nagar, Pune", 18.5480, 73.9010,
                        300, 1200, 550000, 1600000, 4.7, 142, VenueType.PALACE, true, luxury),
                venue(partner, "Celebration Garden", "Lush garden venue with fairy lights, a stage lawn and monsoon indoor backup.",
                        "Baner", "Baner Road, Pune", 18.5590, 73.7868,
                        150, 600, 280000, 750000, 4.6, 98, VenueType.GARDEN, true, outdoor),
                venue(partner, "The Pinnacle Ballroom", "Five-star hotel ballroom with pillar-less interiors and city skyline views.",
                        "Viman Nagar", "Viman Nagar, Pune", 18.5679, 73.9143,
                        180, 500, 400000, 980000, 4.9, 210, VenueType.HOTEL, true, luxury),
                venue(partner, "Shivaji Lawns", "Sprawling lawns with a royal entrance, popular for Maharashtrian weddings.",
                        "Hadapsar", "Hadapsar, Pune", 18.5089, 73.9260,
                        400, 1500, 350000, 900000, 4.4, 76, VenueType.LAWN, true, outdoor),
                venue(partner, "Oakwood Convention", "Modern convention centre for conferences, product launches and large dinners.",
                        "Hinjewadi", "Hinjewadi Phase 1, Pune", 18.5912, 73.7389,
                        120, 900, 180000, 650000, 4.5, 64, VenueType.CONVENTION_CENTRE, true, corporate),
                venue(partner, "Riverstone Farmhouse", "A secluded farmhouse estate for intimate celebrations with family rooms.",
                        "Pirangut", "Pirangut, Pune", 18.5096, 73.6790,
                        80, 350, 220000, 580000, 4.3, 41, VenueType.FARMHOUSE, true, outdoor),
                venue(partner, "Magenta Hall", "Stylish banquet with blush interiors, ideal for engagements and cocktail nights.",
                        "Kothrud", "Kothrud, Pune", 18.5074, 73.8077,
                        80, 280, 150000, 420000, 4.2, 55, VenueType.BANQUET_HALL, true, classic),
                venue(partner, "Horizon Rooftop", "Rooftop party venue with DJ console, lounge seating and city lights.",
                        "Wakad", "Wakad, Pune", 18.5992, 73.7625,
                        60, 220, 90000, 280000, 4.1, 38, VenueType.HOTEL, false, List.of("Parking", "DJ", "AC", "Catering")),
                venue(partner, "Lotus Courtyard", "White-theme courtyard banquet loved for destination-style South Indian weddings.",
                        "Aundh", "Aundh, Pune", 18.5580, 73.8073,
                        200, 700, 320000, 860000, 4.6, 88, VenueType.BANQUET_HALL, true, luxury),
                venue(partner, "Magarpatta Pavilion", "Contemporary banquet inside Magarpatta City with easy parking and nearby hotels.",
                        "Magarpatta", "Magarpatta City, Pune", 18.5167, 73.9270,
                        160, 520, 240000, 640000, 4.4, 45, VenueType.BANQUET_HALL, true, classic),
                venue(partner2, "Saffron Pavilion", "Premium banquet on FC Road with valet, bridal suites and in-house décor.",
                        "Shivajinagar", "FC Road, Pune", 18.5308, 73.8470,
                        180, 550, 300000, 780000, 4.5, 70, VenueType.BANQUET_HALL, true, classic),
                venue(partner2, "Emerald Greens", "Golf-view lawns for elegant outdoor receptions.",
                        "Lohegaon", "Lohegaon, Pune", 18.5793, 73.9089,
                        250, 800, 260000, 720000, 4.4, 52, VenueType.LAWN, true, outdoor),
                venue(partner2, "The Maratha Club", "Club-style venue with indoor hall, poolside cocktails and rooms.",
                        "Camp", "Camp, Pune", 18.5126, 73.8786,
                        100, 400, 200000, 540000, 4.3, 47, VenueType.HOTEL, true, luxury),
                venue(partner2, "Blossom Banquets", "Budget-friendly family banquet with reliable catering.",
                        "Pimple Saudagar", "Pimple Saudagar, Pune", 18.5987, 73.7987,
                        100, 350, 120000, 320000, 4.0, 33, VenueType.BANQUET_HALL, false, intimate),
                venue(partner2, "Nivaas Resort & Lawns", "Hill-facing resort 40 minutes from the city for destination micro-weddings.",
                        "Mulshi", "Mulshi Road, Pune", 18.4690, 73.5070,
                        80, 400, 350000, 950000, 4.7, 61, VenueType.RESORT, true, luxury),
                venue(partner2, "Deccan House", "Boutique heritage bungalow near Deccan Gymkhana for intimate gatherings.",
                        "Deccan", "Prabhat Road, Pune", 18.5167, 73.8415,
                        40, 140, 160000, 420000, 4.8, 44, VenueType.PALACE, true, intimate),
                venue(partner2, "Sinhagad Valley Farms", "Open farm estate with a mandap lawn and rustic dining courtyard.",
                        "Sinhagad Road", "Sinhagad Road, Pune", 18.4575, 73.7750,
                        120, 500, 210000, 560000, 4.2, 39, VenueType.FARMHOUSE, true, outdoor),
                venue(partner2, "Bavdhan Crest Resort", "Quiet resort with a pool lawn and 24 rooms for family stayovers.",
                        "Bavdhan", "Bavdhan, Pune", 18.5152, 73.7780,
                        90, 380, 240000, 680000, 4.4, 51, VenueType.RESORT, true, luxury),
                venue(partner2, "Warje Garden Club", "Neighbourhood garden banquet for birthdays, pujas and small receptions.",
                        "Warje", "Warje, Pune", 18.4862, 73.8004,
                        70, 260, 95000, 260000, 3.9, 28, VenueType.GARDEN, false, intimate),
                venue(partner3, "Bund Garden Ballroom", "River-facing hotel ballroom for polished corporate evenings.",
                        "Bund Garden", "Bund Garden Road, Pune", 18.5344, 73.8772,
                        80, 300, 220000, 620000, 4.6, 73, VenueType.HOTEL, true, corporate),
                venue(partner3, "Yerawada Palace Hall", "Regal banquet with a high ceiling and traditional entrance arch.",
                        "Yerawada", "Yerawada, Pune", 18.5520, 73.8830,
                        220, 750, 280000, 740000, 4.3, 62, VenueType.PALACE, true, classic),
                venue(partner3, "NIBM Lakeview Lawns", "Open lawns near NIBM with indoor backup for monsoon dates.",
                        "NIBM", "NIBM Road, Pune", 18.4730, 73.9015,
                        300, 1100, 320000, 880000, 4.4, 58, VenueType.LAWN, true, outdoor),
                venue(partner3, "Kondhwa Courtyard", "Family banquet with vegetarian kitchens and ample basement parking.",
                        "Kondhwa", "Kondhwa, Pune", 18.4695, 73.8890,
                        110, 400, 140000, 380000, 4.1, 36, VenueType.BANQUET_HALL, true, classic),
                venue(partner3, "Wagholi Greens", "Wide lawns on the east side, suited to baraats and large receptions.",
                        "Wagholi", "Wagholi, Pune", 18.5808, 73.9836,
                        350, 1600, 300000, 850000, 4.2, 47, VenueType.LAWN, true, outdoor),
                venue(partner3, "Kharadi TechHub", "Corporate-first convention floor near the IT corridor.",
                        "Kharadi", "Kharadi, Pune", 18.5516, 73.9352,
                        150, 800, 190000, 620000, 4.5, 69, VenueType.CONVENTION_CENTRE, true, corporate),
                venue(partner3, "Balewadi Sports Club", "Club lawns and an indoor hall beside the sports complex.",
                        "Balewadi", "Balewadi High Street, Pune", 18.5789, 73.7707,
                        100, 450, 180000, 520000, 4.3, 40, VenueType.GARDEN, true, outdoor),
                venue(partner3, "Pashan Lake Pavilion", "Lakeside pavilion for sunset ceremonies and sit-down dinners.",
                        "Pashan", "Pashan, Pune", 18.5345, 73.7830,
                        90, 320, 210000, 540000, 4.6, 48, VenueType.RESORT, true, outdoor),
                venue(partner, "S.B. Road Atelier", "Design-led banquet on Senapati Bapat Road for cocktail receptions.",
                        "Senapati Bapat Road", "Senapati Bapat Road, Pune", 18.5301, 73.8290,
                        70, 240, 170000, 460000, 4.5, 42, VenueType.BANQUET_HALL, true, intimate),
                venue(partner, "Model Colony Manor", "Quiet manor with a courtyard mandap and six guest rooms.",
                        "Model Colony", "Model Colony, Pune", 18.5286, 73.8332,
                        50, 180, 190000, 480000, 4.7, 31, VenueType.PALACE, true, intimate),
                venue(partner2, "Erandwane Ivory Hall", "Ivory-themed hall near JM Road, popular for engagements.",
                        "Erandwane", "Erandwane, Pune", 18.5100, 73.8320,
                        90, 300, 160000, 410000, 4.2, 34, VenueType.BANQUET_HALL, true, classic),
                venue(partner3, "Hinjewadi Lake Convention", "Large-format convention and expo space in Phase 2.",
                        "Hinjewadi", "Hinjewadi Phase 2, Pune", 18.5910, 73.7180,
                        200, 1400, 240000, 820000, 4.4, 57, VenueType.CONVENTION_CENTRE, true, corporate)
        ).stream().filter(v -> v != null).toList();
    }

    private Venue byName(List<Venue> venues, String name) {
        return venues.stream().filter(v -> name.equals(v.getName())).findFirst()
                .orElseThrow(() -> new IllegalStateException("Missing seeded venue: " + name));
    }

    private void backfillLeadStatuses() {
        try {
            entityManager.createNativeQuery("UPDATE leads SET status = 'NEW' WHERE status = 'SENT'").executeUpdate();
            entityManager.createNativeQuery("UPDATE leads SET status = 'QUOTE_SENT' WHERE status = 'QUOTED'").executeUpdate();
            entityManager.createNativeQuery("UPDATE leads SET status = 'REJECTED' WHERE status = 'DECLINED'").executeUpdate();
        } catch (RuntimeException ex) {
            log.debug("Lead status backfill skipped: {}", ex.getMessage());
        }
    }

    private void backfillQuoteStatuses() {
        try {
            entityManager.createNativeQuery("UPDATE quotes SET status = 'BOOKED' WHERE status = 'ACCEPTED'").executeUpdate();
            entityManager.createNativeQuery("""
                    UPDATE bookings SET total_venue_value = booking_amount
                    WHERE total_venue_value IS NULL
                    """).executeUpdate();
            entityManager.createNativeQuery("""
                    UPDATE bookings SET amount_paid = booking_amount
                    WHERE amount_paid IS NULL
                    """).executeUpdate();
            entityManager.createNativeQuery("""
                    UPDATE bookings SET balance_amount = 0 WHERE balance_amount IS NULL
                    """).executeUpdate();
            entityManager.createNativeQuery("""
                    UPDATE bookings SET venue_held_amount = GREATEST(booking_amount - platform_commission, 0)
                    WHERE venue_held_amount IS NULL
                    """).executeUpdate();
            entityManager.createNativeQuery("""
                    UPDATE bookings SET payment_type = 'FULL_PAYMENT' WHERE payment_type IS NULL
                    """).executeUpdate();
        } catch (RuntimeException ex) {
            log.debug("Quote status backfill skipped: {}", ex.getMessage());
        }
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

    private Venue venue(User owner, String name, String description, String area, String address,
                        double lat, double lng, int minCap, int maxCap, int minPrice, int maxPrice,
                        double rating, int reviews, VenueType type, boolean verified, List<String> facilities) {
        if (venueRepository.findByNameIgnoreCase(name).isPresent()) {
            return venueRepository.findByNameIgnoreCase(name).orElseThrow();
        }
        Venue venue = new Venue();
        venue.setOwner(owner);
        venue.setName(name);
        venue.setDescription(description);
        venue.setCity("Pune");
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
        venue.setPackagesNotes("Packages available on request. Manch quotes include transparent inclusions.");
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

    private void syncRatingsFromReviews() {
        java.util.Map<Long, java.util.List<Review>> byVenue = new java.util.HashMap<>();
        for (Review review : reviewRepository.findAll()) {
            if (review.getVenue() == null || review.getVenue().getId() == null) {
                continue;
            }
            byVenue.computeIfAbsent(review.getVenue().getId(), key -> new java.util.ArrayList<>()).add(review);
        }
        for (java.util.Map.Entry<Long, java.util.List<Review>> entry : byVenue.entrySet()) {
            Venue venue = venueRepository.findById(entry.getKey()).orElse(null);
            if (venue == null) {
                continue;
            }
            java.math.BigDecimal average = com.bookmyoccasion.service.VenueRatingCalculator.average(
                    entry.getValue().stream().map(Review::getRating).toList());
            if (average != null) {
                venue.setRating(average);
                venue.setReviewCount(entry.getValue().size());
                venueRepository.save(venue);
            }
        }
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

    private void booking(User customer, Venue venue, Quote quote, EventRequirement requirement, int amount) {
        Booking booking = new Booking();
        booking.setCustomer(customer);
        booking.setVenue(venue);
        booking.setQuote(quote);
        booking.setEventRequirement(requirement);
        booking.setBookingAmount(BigDecimal.valueOf(amount));
        booking.setTotalVenueValue(BigDecimal.valueOf(amount));
        BigDecimal commission = BigDecimal.valueOf(amount).multiply(COMMISSION).setScale(2, RoundingMode.HALF_UP);
        booking.setManchCommission(commission);
        booking.setAmountPaid(BigDecimal.valueOf(amount));
        booking.setBalanceAmount(BigDecimal.ZERO);
        booking.setVenueHeldAmount(BigDecimal.valueOf(amount).subtract(commission));
        booking.setPaymentType(com.bookmyoccasion.enums.PaymentType.FULL_PAYMENT);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setBookingDate(requirement.getEventDate());
        bookingRepository.save(booking);
    }
}
