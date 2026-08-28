package com.example.cinemabooking.controller;

import com.example.cinemabooking.dto.ApiResponse;
import com.example.cinemabooking.dto.DashboardDto;
import com.example.cinemabooking.service.DashboardService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {
    private final DashboardService dashboardService;

    public AdminDashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public ApiResponse<DashboardDto> getStats() {
        return ApiResponse.ok("Dashboard stats fetched", dashboardService.getStats());
    }
}
