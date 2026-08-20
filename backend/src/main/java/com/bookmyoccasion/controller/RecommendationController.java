package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.VenueSummaryDto;
import com.bookmyoccasion.service.EventRequirementService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/venues")
public class RecommendationController {

    private final EventRequirementService requirementService;

    public RecommendationController(EventRequirementService requirementService) {
        this.requirementService = requirementService;
    }

    @GetMapping("/recommendations")
    public ResponseEntity<ApiResponse<List<VenueSummaryDto>>> recommendations(@RequestParam Long requirementId) {
        return ResponseEntity.ok(ApiResponse.ok(requirementService.recommendationSummaries(requirementId)));
    }
}
