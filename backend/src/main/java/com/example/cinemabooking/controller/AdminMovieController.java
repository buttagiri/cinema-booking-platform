package com.example.cinemabooking.controller;

import com.example.cinemabooking.dto.ApiResponse;
import com.example.cinemabooking.entity.Movie;
import com.example.cinemabooking.service.MovieService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/movies")
public class AdminMovieController {
    private final MovieService movieService;

    public AdminMovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @GetMapping
    public ApiResponse<List<Movie>> getAll() {
        return ApiResponse.ok("Movies fetched", movieService.getAllForAdmin());
    }

    @PostMapping
    public ApiResponse<Movie> create(@RequestBody Movie movie) {
        return ApiResponse.ok("Movie created", movieService.create(movie));
    }

    @PutMapping("/{id}")
    public ApiResponse<Movie> update(@PathVariable Long id, @RequestBody Movie movie) {
        return ApiResponse.ok("Movie updated", movieService.update(id, movie));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        movieService.deactivate(id);
        return ApiResponse.ok("Movie deactivated", null);
    }
}
