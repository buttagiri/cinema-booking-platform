package com.example.cinemabooking.service;

import com.example.cinemabooking.entity.Cinema;
import com.example.cinemabooking.entity.Screen;
import com.example.cinemabooking.entity.Seat;
import com.example.cinemabooking.entity.SeatType;
import com.example.cinemabooking.exception.ApiException;
import com.example.cinemabooking.repository.CinemaRepository;
import com.example.cinemabooking.repository.ScreenRepository;
import com.example.cinemabooking.repository.SeatRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class CinemaService {
    private final CinemaRepository cinemaRepository;
    private final ScreenRepository screenRepository;
    private final SeatRepository seatRepository;

    public CinemaService(CinemaRepository cinemaRepository, ScreenRepository screenRepository, SeatRepository seatRepository) {
        this.cinemaRepository = cinemaRepository;
        this.screenRepository = screenRepository;
        this.seatRepository = seatRepository;
    }

    public List<Cinema> getAllActive() {
        return cinemaRepository.findByActiveTrue();
    }

    public List<Cinema> getAllForAdmin() {
        return cinemaRepository.findAll();
    }

    public Cinema getById(Long id) {
        return cinemaRepository.findById(id)
                .orElseThrow(() -> new ApiException("Cinema not found", HttpStatus.NOT_FOUND));
    }

    public Cinema create(Cinema cinema) {
        return cinemaRepository.save(cinema);
    }

    public Cinema update(Long id, Cinema updated) {
        Cinema cinema = getById(id);
        cinema.setName(updated.getName());
        cinema.setAddress(updated.getAddress());
        cinema.setCity(updated.getCity());
        return cinemaRepository.save(cinema);
    }

    public void deactivate(Long id) {
        Cinema cinema = getById(id);
        cinema.setActive(false);
        cinemaRepository.save(cinema);
    }

    public Screen addScreen(Long cinemaId, Screen screen) {
        Cinema cinema = getById(cinemaId);
        screen.setCinema(cinema);
        Screen saved = screenRepository.save(screen);
        generateSeats(saved);
        return saved;
    }

    // Auto-generates a seat grid for a newly created screen so it's immediately
    // bookable. The last two rows are marked PREMIUM, matching the seed data convention.
    private void generateSeats(Screen screen) {
        if (screen.getRowsCount() == null || screen.getSeatsPerRow() == null) return;
        char[] rows = "ABCDEFGHIJ".toCharArray();
        int rowCount = Math.min(screen.getRowsCount(), rows.length);
        List<Seat> seats = new ArrayList<>();
        for (int r = 0; r < rowCount; r++) {
            for (int n = 1; n <= screen.getSeatsPerRow(); n++) {
                Seat seat = new Seat();
                seat.setRow(String.valueOf(rows[r]));
                seat.setNumber(n);
                seat.setScreen(screen);
                seat.setSeatType(r >= rowCount - 2 ? SeatType.PREMIUM : SeatType.REGULAR);
                seats.add(seat);
            }
        }
        seatRepository.saveAll(seats);
    }

    public Screen updateScreen(Long screenId, Screen updated) {
        Screen screen = screenRepository.findById(screenId)
                .orElseThrow(() -> new ApiException("Screen not found", HttpStatus.NOT_FOUND));
        screen.setName(updated.getName());
        screen.setScreenType(updated.getScreenType());
        screen.setRowsCount(updated.getRowsCount());
        screen.setSeatsPerRow(updated.getSeatsPerRow());
        return screenRepository.save(screen);
    }

    public List<Screen> getScreensByCinema(Long cinemaId) {
        return screenRepository.findByCinemaId(cinemaId);
    }
}
