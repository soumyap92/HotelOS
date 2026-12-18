package com.hotelos.controller;

import com.hotelos.dto.RevenueAnalyticsResponse;
import com.hotelos.service.RevenueAnalyticsService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "http://localhost:5173")
public class RevenueAnalyticsController {

    private final RevenueAnalyticsService service;

    public RevenueAnalyticsController(RevenueAnalyticsService service) {
        this.service = service;
    }

    @GetMapping("/revenue")
    public RevenueAnalyticsResponse getRevenue() {
        return service.getRevenueAnalytics();
    }
}