package com.bookmyoccasion.service;

import com.bookmyoccasion.entity.Venue;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LeadTargetSelectorTest {

    @Test
    void keepsPreferredWhenAlreadyInTopMatches() {
        List<Venue> ranked = List.of(venue(1), venue(7), venue(3), venue(4), venue(5), venue(6), venue(8));
        List<Venue> selected = LeadTargetSelector.select(ranked, venue(7), 6);

        assertEquals(6, selected.size());
        assertEquals(1, selected.stream().filter(item -> item.getId() == 7L).count());
        assertEquals(List.of(1L, 7L, 3L, 4L, 5L, 6L), selected.stream().map(Venue::getId).toList());
    }

    @Test
    void insertsPreferredAndDropsLowestRanked() {
        List<Venue> ranked = List.of(venue(1), venue(2), venue(3), venue(4), venue(5), venue(6));
        List<Venue> selected = LeadTargetSelector.select(ranked, venue(99), 6);

        assertEquals(6, selected.size());
        assertEquals(99L, selected.getLast().getId());
        assertTrue(selected.stream().noneMatch(item -> item.getId() == 6L));
        assertEquals(List.of(1L, 2L, 3L, 4L, 5L, 99L), selected.stream().map(Venue::getId).toList());
    }

    @Test
    void neverExceedsMaximum() {
        List<Venue> ranked = List.of(venue(1), venue(2), venue(3), venue(4), venue(5), venue(6), venue(7));
        assertEquals(6, LeadTargetSelector.select(ranked, venue(1), 6).size());
        assertEquals(6, LeadTargetSelector.select(ranked, venue(99), 6).size());
    }

    private Venue venue(long id) {
        Venue venue = new Venue();
        venue.setId(id);
        venue.setName("Venue " + id);
        return venue;
    }
}
