package com.example.cinemabooking.controller;

import com.example.cinemabooking.dto.ApiResponse;
import com.example.cinemabooking.entity.Cinema;
import com.example.cinemabooking.entity.Screen;
import com.example.cinemabooking.service.CinemaService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/cinemas")
public class AdminCinemaController {
    private final CinemaService cinemaService;

    public AdminCinemaController(CinemaService cinemaService) {
        this.cinemaService = cinemaService;
    }

    @GetMapping
    public ApiResponse<List<Cinema>> getAll() {
        return ApiResponse.ok("Cinemas fetched", cinemaService.getAllForAdmin());
    }

    @PostMapping
    public ApiResponse<Cinema> create(@RequestBody Cinema cinema) {
        return ApiResponse.ok("Cinema created", cinemaService.create(cinema));
    }

    @PutMapping("/{id}")
    public ApiResponse<Cinema> update(@PathVariable Long id, @RequestBody Cinema cinema) {
        return ApiResponse.ok("Cinema updated", cinemaService.update(id, cinema));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        cinemaService.deactivate(id);
        return ApiResponse.ok("Cinema deactivated", null);
    }

    @GetMapping("/{id}/screens")
    public ApiResponse<List<Screen>> getScreens(@PathVariable Long id) {
        return ApiResponse.ok("Screens fetched", cinemaService.getScreensByCinema(id));
    }
}
