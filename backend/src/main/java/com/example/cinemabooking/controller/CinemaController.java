package com.example.cinemabooking.controller;

import com.example.cinemabooking.dto.ApiResponse;
import com.example.cinemabooking.entity.Cinema;
import com.example.cinemabooking.service.CinemaService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cinemas")
public class CinemaController {
    private final CinemaService cinemaService;

    public CinemaController(CinemaService cinemaService) {
        this.cinemaService = cinemaService;
    }

    @GetMapping
    public ApiResponse<List<Cinema>> getAll() {
        return ApiResponse.ok("Cinemas fetched", cinemaService.getAllActive());
    }

    @GetMapping("/{id}")
    public ApiResponse<Cinema> getById(@PathVariable Long id) {
        return ApiResponse.ok("Cinema fetched", cinemaService.getById(id));
    }
}
