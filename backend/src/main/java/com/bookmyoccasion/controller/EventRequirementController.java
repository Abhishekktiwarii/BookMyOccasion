package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.CreateEventRequirementRequest;
import com.bookmyoccasion.dto.EventRequirementDto;
import com.bookmyoccasion.dto.ParseRequirementRequest;
import com.bookmyoccasion.dto.RecommendationPageResponse;
import com.bookmyoccasion.service.EventRequirementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/event-requirements")
public class EventRequirementController {

    private final EventRequirementService requirementService;

    public EventRequirementController(EventRequirementService requirementService) {
        this.requirementService = requirementService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<EventRequirementDto>> create(@Valid @RequestBody CreateEventRequirementRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Event requirement created", requirementService.create(request)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<EventRequirementDto>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(requirementService.get(id)));
    }

    @GetMapping("/{id}/recommendations")
    public ResponseEntity<ApiResponse<RecommendationPageResponse>> recommendations(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "6") int size
    ) {
        RecommendationPageResponse data = requirementService.recommendations(id, page, size);
        String message = data.getTotalElements() == 0
                ? "No matching venues found in this city."
                : "Top matching venues";
        return ResponseEntity.ok(ApiResponse.ok(message, data));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<EventRequirementDto>>> mine() {
        return ResponseEntity.ok(ApiResponse.ok(requirementService.myRequirements()));
    }

    @PostMapping("/parse")
    public ResponseEntity<ApiResponse<CreateEventRequirementRequest>> parse(@Valid @RequestBody ParseRequirementRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Parsed", requirementService.parseNaturalLanguage(request)));
    }

    @GetMapping("/ai-status")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> aiStatus() {
        return ResponseEntity.ok(ApiResponse.ok(Map.of("available", requirementService.isParserAvailable())));
    }
}
