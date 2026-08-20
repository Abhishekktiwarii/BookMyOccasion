package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class RecommendationPageResponse {

    private List<VenueRecommendationResponse> content;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;
    private boolean hasNext;

    public static RecommendationPageResponse of(List<VenueRecommendationResponse> ranked, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = size <= 0 ? 6 : Math.min(size, 50);
        int total = ranked == null ? 0 : ranked.size();
        int totalPages = total == 0 ? 0 : (int) Math.ceil(total / (double) safeSize);
        int from = safePage * safeSize;
        List<VenueRecommendationResponse> content = ranked == null || from >= total
                ? List.of()
                : List.copyOf(ranked.subList(from, Math.min(from + safeSize, total)));
        return RecommendationPageResponse.builder()
                .content(content)
                .page(safePage)
                .size(safeSize)
                .totalElements(total)
                .totalPages(totalPages)
                .hasNext(safePage + 1 < totalPages)
                .build();
    }

    public static RecommendationPageResponse empty(int page, int size) {
        return of(List.of(), page, size);
    }
}
