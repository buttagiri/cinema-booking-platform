package com.example.cinemabooking.service;

import com.example.cinemabooking.dto.BookingResponseDto;
import com.example.cinemabooking.dto.CreateBookingRequest;
import com.example.cinemabooking.dto.SeatDto;
import com.example.cinemabooking.entity.*;
import com.example.cinemabooking.exception.ApiException;
import com.example.cinemabooking.repository.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private static final String ALPHANUMERIC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I ambiguity
    private static final SecureRandom RANDOM = new SecureRandom();

    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final ShowRepository showRepository;
    private final SeatRepository seatRepository;
    private final SeatService seatService;

    public BookingService(BookingRepository bookingRepository, BookingSeatRepository bookingSeatRepository,
                           ShowRepository showRepository, SeatRepository seatRepository, SeatService seatService) {
        this.bookingRepository = bookingRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.showRepository = showRepository;
        this.seatRepository = seatRepository;
        this.seatService = seatService;
    }

    @Transactional
    public BookingResponseDto createBooking(CreateBookingRequest request) {
        Show show = showRepository.findById(request.getShowId())
                .filter(Show::isActive)
                .orElseThrow(() -> new ApiException("Show not found", HttpStatus.NOT_FOUND));

        if (show.getShowDate().isBefore(LocalDateTime.now().toLocalDate())) {
            throw new ApiException("This show has already ended", HttpStatus.BAD_REQUEST);
        }

        Set<Long> requestedSeatIds = new LinkedHashSet<>(request.getSeatIds());
        List<Seat> seats = seatRepository.findAllById(requestedSeatIds);
        if (seats.size() != requestedSeatIds.size()) {
            throw new ApiException("One or more selected seats do not exist", HttpStatus.BAD_REQUEST);
        }
        for (Seat seat : seats) {
            if (!seat.getScreen().getId().equals(show.getScreen().getId())) {
                throw new ApiException("Selected seat does not belong to this show's screen", HttpStatus.BAD_REQUEST);
            }
        }

        // Authoritative server-side availability check. The DB unique constraint on
        // (show_id, seat_id) in booking_seats is the final safety net against races.
        Set<Long> alreadyBooked = bookingSeatRepository.findActiveByShowId(show.getId()).stream()
                .map(bs -> bs.getSeat().getId())
                .collect(Collectors.toSet());
        for (Long seatId : requestedSeatIds) {
            if (alreadyBooked.contains(seatId)) {
                throw new ApiException("Selected seat is no longer available", HttpStatus.CONFLICT);
            }
        }

        Map<Long, SeatDto> priceMap = seatService.getSeatMapForShow(show).stream()
                .collect(Collectors.toMap(SeatDto::getSeatId, d -> d));

        Booking booking = new Booking();
        booking.setBookingReference(generateUniqueReference());
        booking.setShow(show);
        booking.setCustomerName(request.getCustomerName().trim());
        booking.setCustomerMobile(request.getCustomerMobile().trim());
        booking.setStatus(BookingStatus.CONFIRMED); // mock payment: instant confirmation for v1
        booking.setCreatedAt(LocalDateTime.now());

        BigDecimal total = BigDecimal.ZERO;
        List<BookingSeat> bookingSeats = new ArrayList<>();
        for (Seat seat : seats) {
            BookingSeat bs = new BookingSeat();
            bs.setBooking(booking);
            bs.setShow(show);
            bs.setSeat(seat);
            BigDecimal price = priceMap.get(seat.getId()).getPrice();
            bs.setPrice(price);
            total = total.add(price);
            bookingSeats.add(bs);
        }
        booking.setTotalAmount(total);
        booking.setBookingSeats(bookingSeats);

        try {
            bookingRepository.save(booking);
        } catch (DataIntegrityViolationException e) {
            // Another request won the race on the unique (show_id, seat_id) constraint.
            throw new ApiException("Selected seat is no longer available", HttpStatus.CONFLICT);
        }

        return toResponseDto(booking);
    }

    public BookingResponseDto lookupBooking(String bookingReference, String mobile) {
        Booking booking = bookingRepository.findByBookingReferenceAndCustomerMobile(bookingReference, mobile)
                .orElseThrow(() -> new ApiException("Booking not found. Check your booking ID and mobile number.", HttpStatus.NOT_FOUND));
        return toResponseDto(booking);
    }

    public List<Booking> getAllForAdmin() {
        return bookingRepository.findAll();
    }

    private String generateUniqueReference() {
        String ref;
        do {
            StringBuilder sb = new StringBuilder("CIN-");
            for (int i = 0; i < 6; i++) {
                sb.append(ALPHANUMERIC.charAt(RANDOM.nextInt(ALPHANUMERIC.length())));
            }
            ref = sb.toString();
        } while (bookingRepository.findByBookingReference(ref).isPresent());
        return ref;
    }

    private BookingResponseDto toResponseDto(Booking booking) {
        BookingResponseDto dto = new BookingResponseDto();
        dto.setBookingReference(booking.getBookingReference());
        Show show = booking.getShow();
        dto.setMovieTitle(show.getMovie().getTitle());
        dto.setPosterUrl(show.getMovie().getPosterUrl());
        dto.setCinemaName(show.getScreen().getCinema().getName());
        dto.setScreenName(show.getScreen().getName());
        dto.setShowDate(show.getShowDate());
        dto.setStartTime(show.getStartTime());
        dto.setFormat(show.getFormat());
        dto.setSeats(booking.getBookingSeats().stream()
                .map(bs -> bs.getSeat().getLabel())
                .sorted()
                .collect(Collectors.toList()));
        dto.setCustomerName(booking.getCustomerName());
        dto.setMaskedMobile(maskMobile(booking.getCustomerMobile()));
        dto.setTotalAmount(booking.getTotalAmount());
        dto.setStatus(booking.getStatus().name());
        return dto;
    }

    private String maskMobile(String mobile) {
        if (mobile == null || mobile.length() < 4) return "XXXXXXXXXX";
        return "XXXXXX" + mobile.substring(mobile.length() - 4);
    }
}
