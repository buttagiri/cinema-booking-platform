package com.example.cinemabooking.controller;

import com.example.cinemabooking.dto.ApiResponse;
import com.example.cinemabooking.entity.Screen;
import com.example.cinemabooking.service.CinemaService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/screens")
public class AdminScreenController {
    private final CinemaService cinemaService;

    public AdminScreenController(CinemaService cinemaService) {
        this.cinemaService = cinemaService;
    }

    @PostMapping("/cinema/{cinemaId}")
    public ApiResponse<Screen> create(@PathVariable Long cinemaId, @RequestBody Screen screen) {
        return ApiResponse.ok("Screen created", cinemaService.addScreen(cinemaId, screen));
    }

    @PutMapping("/{id}")
    public ApiResponse<Screen> update(@PathVariable Long id, @RequestBody Screen screen) {
        return ApiResponse.ok("Screen updated", cinemaService.updateScreen(id, screen));
    }
}
