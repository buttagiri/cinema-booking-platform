package com.example.cinemabooking.controller;

import com.example.cinemabooking.dto.ApiResponse;
import com.example.cinemabooking.dto.SeatDto;
import com.example.cinemabooking.dto.ShowDto;
import com.example.cinemabooking.entity.Show;
import com.example.cinemabooking.service.SeatService;
import com.example.cinemabooking.service.ShowService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ShowController {
    private final ShowService showService;
    private final SeatService seatService;

    public ShowController(ShowService showService, SeatService seatService) {
        this.showService = showService;
        this.seatService = seatService;
    }

    @GetMapping("/movies/{movieId}/shows")
    public ApiResponse<List<ShowDto>> getShowsForMovie(
            @PathVariable Long movieId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ApiResponse.ok("Shows fetched", showService.getShowsForMovie(movieId, date));
    }

    @GetMapping("/shows/{showId}")
    public ApiResponse<ShowDto> getShow(@PathVariable Long showId) {
        return ApiResponse.ok("Show fetched", showService.getShowDtoById(showId));
    }

    @GetMapping("/shows/{showId}/seats")
    public ApiResponse<List<SeatDto>> getSeatsForShow(@PathVariable Long showId) {
        Show show = showService.getById(showId);
        return ApiResponse.ok("Seat map fetched", seatService.getSeatMapForShow(show));
    }
}
