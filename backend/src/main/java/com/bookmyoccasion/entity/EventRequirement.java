package com.bookmyoccasion.entity;

import com.bookmyoccasion.enums.EventType;
import com.bookmyoccasion.enums.RequirementStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "event_requirements")
public class EventRequirement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id")
    private User customer;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private EventType eventType;

    @Column(nullable = false, length = 80)
    private String city;

    @Column(nullable = false)
    private LocalDate eventDate;

    @Column(nullable = false)
    private Integer guestCount;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal minBudget;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal maxBudget;

    @Column(length = 2000)
    private String requirements;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private RequirementStatus status;

    @ElementCollection
    @CollectionTable(name = "event_requirement_facilities", joinColumns = @JoinColumn(name = "requirement_id"))
    @Column(name = "facility_name", nullable = false, length = 80)
    private List<String> facilities = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
        if (status == null) {
            status = RequirementStatus.DRAFT;
        }
    }
}
