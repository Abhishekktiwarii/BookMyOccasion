package com.bookmyoccasion.service;

import com.bookmyoccasion.entity.Venue;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/**
 * Picks at most {@code max} venues for lead creation: highest-ranked matches,
 * always including the customer's preferred venue.
 */
public final class LeadTargetSelector {

    private LeadTargetSelector() {
    }

    public static List<Venue> select(List<Venue> rankedMatches, Venue preferred, int max) {
        int limit = Math.max(1, max);
        List<Venue> selected = new ArrayList<>();
        if (rankedMatches != null) {
            for (Venue venue : rankedMatches) {
                if (venue == null || contains(selected, venue)) {
                    continue;
                }
                if (selected.size() >= limit) {
                    break;
                }
                selected.add(venue);
            }
        }
        if (preferred == null) {
            return selected;
        }
        if (contains(selected, preferred)) {
            return selected;
        }
        if (selected.size() >= limit && !selected.isEmpty()) {
            selected.remove(selected.size() - 1);
        }
        selected.add(preferred);
        return selected;
    }

    private static boolean contains(List<Venue> venues, Venue candidate) {
        Long id = candidate.getId();
        if (id == null) {
            return venues.stream().anyMatch(item -> item == candidate);
        }
        return venues.stream().anyMatch(item -> Objects.equals(item.getId(), id));
    }
}
