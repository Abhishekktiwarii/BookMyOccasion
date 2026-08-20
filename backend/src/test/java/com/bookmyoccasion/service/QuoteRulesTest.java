package com.bookmyoccasion.service;

import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Lead;
import com.bookmyoccasion.entity.Quote;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.enums.QuoteStatus;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class QuoteRulesTest {

    @Test
    void expiredWhenValidUntilIsPast() {
        Quote quote = baseQuote(QuoteStatus.SENT);
        quote.setValidUntil(LocalDate.of(2026, 1, 1));
        assertTrue(QuoteRules.isExpired(quote, LocalDate.of(2026, 8, 21)));
        assertEquals("Sorry, this quote has expired.",
                QuoteRules.selectionBlockReason(quote, 3L, false, LocalDate.of(2026, 8, 21)));
    }

    @Test
    void rejectsAnotherCustomersQuote() {
        Quote quote = baseQuote(QuoteStatus.SENT);
        assertEquals("This quote does not belong to your event.",
                QuoteRules.selectionBlockReason(quote, 99L, false, LocalDate.of(2026, 8, 21)));
    }

    @Test
    void blocksRejectedAndSiblingBookedQuotes() {
        Quote rejected = baseQuote(QuoteStatus.REJECTED);
        assertEquals("This quote is no longer available.",
                QuoteRules.selectionBlockReason(rejected, 3L, false, LocalDate.of(2026, 8, 21)));

        Quote open = baseQuote(QuoteStatus.SENT);
        assertEquals("This quote is no longer available.",
                QuoteRules.selectionBlockReason(open, 3L, true, LocalDate.of(2026, 8, 21)));
    }

    @Test
    void summaryRequiresSelection() {
        Quote quote = baseQuote(QuoteStatus.SENT);
        assertEquals("Select this quote before continuing.",
                QuoteRules.summaryBlockReason(quote, 3L, false, LocalDate.of(2026, 8, 21)));

        quote.setStatus(QuoteStatus.SELECTED);
        assertNull(QuoteRules.summaryBlockReason(quote, 3L, false, LocalDate.of(2026, 8, 21)));
    }

    @Test
    void selectedQuoteCanBeReselected() {
        Quote quote = baseQuote(QuoteStatus.SELECTED);
        assertNull(QuoteRules.selectionBlockReason(quote, 3L, false, LocalDate.of(2026, 8, 21)));
    }

    private Quote baseQuote(QuoteStatus status) {
        User customer = new User();
        customer.setId(3L);
        EventRequirement requirement = new EventRequirement();
        requirement.setCustomer(customer);
        requirement.setEventDate(LocalDate.of(2026, 12, 20));
        Lead lead = new Lead();
        lead.setRequirement(requirement);
        Venue venue = new Venue();
        venue.setId(1L);
        Quote quote = new Quote();
        quote.setCustomer(customer);
        quote.setLead(lead);
        quote.setVenue(venue);
        quote.setTotalAmount(BigDecimal.valueOf(600000));
        quote.setValidUntil(LocalDate.of(2026, 12, 25));
        quote.setStatus(status);
        return quote;
    }
}
