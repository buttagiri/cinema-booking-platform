package com.example.cinemabooking.controller;

import com.example.cinemabooking.dto.ApiResponse;
import com.example.cinemabooking.entity.Show;
import com.example.cinemabooking.service.ShowService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/shows")
public class AdminShowController {
    private final ShowService showService;

    public AdminShowController(ShowService showService) {
        this.showService = showService;
    }

    @GetMapping
    public ApiResponse<List<Show>> getAll() {
        return ApiResponse.ok("Shows fetched", showService.getAllForAdmin());
    }

    @PostMapping
    public ApiResponse<Show> create(@RequestBody Show show) {
        return ApiResponse.ok("Show created", showService.create(show));
    }

    @PutMapping("/{id}")
    public ApiResponse<Show> update(@PathVariable Long id, @RequestBody Show show) {
        return ApiResponse.ok("Show updated", showService.update(id, show));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        showService.deactivate(id);
        return ApiResponse.ok("Show deactivated", null);
    }
}
