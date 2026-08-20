package com.bookmyoccasion.service;

/**
 * Point weights for the venue matching engine. Totals 100.
 * Change these constants to retune ranking without touching scoring logic.
 */
public final class MatchingWeights {

    public static final double BUDGET = 30.0;
    public static final double LOCATION = 25.0;
    public static final double CAPACITY = 20.0;
    public static final double FACILITIES = 15.0;
    public static final double RATING = 10.0;

    /** Default page size for the first "Top Matches" batch. Ranking itself is not capped. */
    public static final int TOP_N = 6;

    /** Guest counts above this multiple of maxCapacity are treated as impossible. */
    public static final double CAPACITY_HARD_LIMIT_RATIO = 1.20;

    /** Price gap within this fraction of the nearer budget bound is a partial match. */
    public static final double BUDGET_SLIGHT_OUTSIDE_RATIO = 0.20;

    public static final double STRONG_THRESHOLD = 0.80;
    public static final double WEAK_THRESHOLD = 0.50;

    private MatchingWeights() {
    }
}
