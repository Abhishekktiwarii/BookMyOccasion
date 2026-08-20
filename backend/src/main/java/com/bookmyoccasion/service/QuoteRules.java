package com.bookmyoccasion.service;

import com.bookmyoccasion.entity.Quote;
import com.bookmyoccasion.enums.QuoteStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Shared quote eligibility checks for selection and booking preparation.
 */
public final class QuoteRules {

    private QuoteRules() {
    }

    public static boolean isExpired(Quote quote, LocalDate today) {
        if (quote == null) {
            return true;
        }
        if (quote.getStatus() == QuoteStatus.EXPIRED) {
            return true;
        }
        LocalDate validUntil = quote.getValidUntil();
        return validUntil != null && today != null && validUntil.isBefore(today);
    }

    public static boolean isBooked(Quote quote) {
        return quote != null && quote.getStatus() == QuoteStatus.BOOKED;
    }

    public static boolean isSelected(Quote quote) {
        return quote != null && quote.getStatus() == QuoteStatus.SELECTED;
    }

    public static boolean hasValidAmount(Quote quote) {
        return quote != null && quote.getTotalAmount() != null && quote.getTotalAmount().compareTo(BigDecimal.ZERO) > 0;
    }

    public static String selectionBlockReason(Quote quote, Long customerId, boolean siblingBooked, LocalDate today) {
        String common = commonBlockReason(quote, customerId, siblingBooked, today, false);
        if (common != null) {
            return common;
        }
        if (isBooked(quote)) {
            return "This quote is no longer available.";
        }
        return null;
    }

    public static String summaryBlockReason(Quote quote, Long customerId, boolean siblingBooked, LocalDate today) {
        String common = commonBlockReason(quote, customerId, siblingBooked, today, true);
        if (common != null) {
            return common;
        }
        if (!isSelected(quote) && !isBooked(quote)) {
            return "Select this quote before continuing.";
        }
        return null;
    }

    private static String commonBlockReason(
            Quote quote,
            Long customerId,
            boolean siblingBooked,
            LocalDate today,
            boolean bookedOk
    ) {
        if (quote == null) {
            return "This quote is no longer available.";
        }
        if (!ownsQuote(quote, customerId)) {
            return "This quote does not belong to your event.";
        }
        if (quote.getLead() == null || quote.getLead().getRequirement() == null) {
            return "This quote does not belong to your event.";
        }
        if (quote.getStatus() == QuoteStatus.REJECTED) {
            return "This quote is no longer available.";
        }
        if (isExpired(quote, today)) {
            return "Sorry, this quote has expired.";
        }
        if (siblingBooked && !(bookedOk && isBooked(quote))) {
            return "This quote is no longer available.";
        }
        if (quote.getVenue() == null || quote.getVenue().getId() == null) {
            return "This quote is no longer available.";
        }
        if (quote.getLead().getRequirement().getEventDate() == null) {
            return "This quote is no longer available.";
        }
        if (!hasValidAmount(quote)) {
            return "This quote is no longer available.";
        }
        return null;
    }

    private static boolean ownsQuote(Quote quote, Long customerId) {
        if (quote.getCustomer() == null || customerId == null || !customerId.equals(quote.getCustomer().getId())) {
            return false;
        }
        if (quote.getLead() != null
                && quote.getLead().getRequirement() != null
                && quote.getLead().getRequirement().getCustomer() != null) {
            return customerId.equals(quote.getLead().getRequirement().getCustomer().getId());
        }
        return true;
    }
}
