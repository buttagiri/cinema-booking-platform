package com.example.cinemabooking.controller;

import com.example.cinemabooking.dto.ApiResponse;
import com.example.cinemabooking.entity.Movie;
import com.example.cinemabooking.service.MovieService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movies")
public class MovieController {
    private final MovieService movieService;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @GetMapping
    public ApiResponse<List<Movie>> getAll() {
        return ApiResponse.ok("Movies fetched", movieService.getAllActive());
    }

    @GetMapping("/{id}")
    public ApiResponse<Movie> getById(@PathVariable Long id) {
        return ApiResponse.ok("Movie fetched", movieService.getById(id));
    }
}
