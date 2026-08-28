package com.example.cinemabooking.service;

import com.example.cinemabooking.dto.SeatDto;
import com.example.cinemabooking.entity.BookingSeat;
import com.example.cinemabooking.entity.Seat;
import com.example.cinemabooking.entity.Show;
import com.example.cinemabooking.repository.BookingSeatRepository;
import com.example.cinemabooking.repository.SeatRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class SeatService {
    private final SeatRepository seatRepository;
    private final BookingSeatRepository bookingSeatRepository;

    public SeatService(SeatRepository seatRepository, BookingSeatRepository bookingSeatRepository) {
        this.seatRepository = seatRepository;
        this.bookingSeatRepository = bookingSeatRepository;
    }

    public List<SeatDto> getSeatMapForShow(Show show) {
        List<Seat> seats = seatRepository.findByScreenIdOrderByRowAscNumberAsc(show.getScreen().getId());
        Set<Long> bookedSeatIds = bookingSeatRepository.findActiveByShowId(show.getId()).stream()
                .map(bs -> bs.getSeat().getId())
                .collect(Collectors.toSet());

        return seats.stream().map(seat -> {
            SeatDto dto = new SeatDto();
            dto.setSeatId(seat.getId());
            dto.setRow(seat.getRow());
            dto.setNumber(seat.getNumber());
            dto.setLabel(seat.getLabel());
            dto.setSeatType(seat.getSeatType().name());
            dto.setStatus(bookedSeatIds.contains(seat.getId()) ? "BOOKED" : "AVAILABLE");
            java.math.BigDecimal base = show.getTicketPrice();
            java.math.BigDecimal price = switch (seat.getSeatType()) {
                case PREMIUM -> base.multiply(new java.math.BigDecimal("1.3"));
                case RECLINER -> base.multiply(new java.math.BigDecimal("1.6"));
                default -> base;
            };
            dto.setPrice(price.setScale(0, java.math.RoundingMode.HALF_UP));
            return dto;
        }).collect(Collectors.toList());
    }
}
