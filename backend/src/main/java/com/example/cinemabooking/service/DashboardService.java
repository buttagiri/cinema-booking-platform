package com.example.cinemabooking.service;

import com.example.cinemabooking.dto.DashboardDto;
import com.example.cinemabooking.entity.Booking;
import com.example.cinemabooking.entity.BookingStatus;
import com.example.cinemabooking.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DashboardService {
    private final MovieRepository movieRepository;
    private final CinemaRepository cinemaRepository;
    private final ShowRepository showRepository;
    private final BookingRepository bookingRepository;

    public DashboardService(MovieRepository movieRepository, CinemaRepository cinemaRepository,
                             ShowRepository showRepository, BookingRepository bookingRepository) {
        this.movieRepository = movieRepository;
        this.cinemaRepository = cinemaRepository;
        this.showRepository = showRepository;
        this.bookingRepository = bookingRepository;
    }

    public DashboardDto getStats() {
        DashboardDto dto = new DashboardDto();
        dto.setTotalMovies(movieRepository.findByActiveTrue().size());
        dto.setTotalCinemas(cinemaRepository.findByActiveTrue().size());
        dto.setTodaysShows(showRepository.findByShowDate(LocalDate.now()).size());

        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);
        List<Booking> todaysBookings = bookingRepository.findByCreatedAtBetween(startOfDay, endOfDay);
        dto.setTodaysBookings(todaysBookings.size());
        BigDecimal revenue = todaysBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.CONFIRMED)
                .map(Booking::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        dto.setTodaysRevenue(revenue);
        dto.setTotalBookings(bookingRepository.count());
        return dto;
    }
}
