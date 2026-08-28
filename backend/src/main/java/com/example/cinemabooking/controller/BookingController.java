package com.example.cinemabooking.controller;

import com.example.cinemabooking.dto.ApiResponse;
import com.example.cinemabooking.dto.BookingResponseDto;
import com.example.cinemabooking.dto.CreateBookingRequest;
import com.example.cinemabooking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ApiResponse<BookingResponseDto> create(@Valid @RequestBody CreateBookingRequest request) {
        return ApiResponse.ok("Booking created successfully", bookingService.createBooking(request));
    }

    @GetMapping("/lookup")
    public ApiResponse<BookingResponseDto> lookup(@RequestParam String bookingReference, @RequestParam String mobile) {
        return ApiResponse.ok("Booking found", bookingService.lookupBooking(bookingReference, mobile));
    }
}
