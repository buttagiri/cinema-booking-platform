package com.example.cinemabooking.config;

import com.example.cinemabooking.entity.*;
import com.example.cinemabooking.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;

@Component
public class DataSeeder implements CommandLineRunner {

    private final AdminRepository adminRepository;
    private final MovieRepository movieRepository;
    private final CinemaRepository cinemaRepository;
    private final ScreenRepository screenRepository;
    private final SeatRepository seatRepository;
    private final ShowRepository showRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(AdminRepository adminRepository, MovieRepository movieRepository,
                       CinemaRepository cinemaRepository, ScreenRepository screenRepository,
                       SeatRepository seatRepository, ShowRepository showRepository,
                       PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.movieRepository = movieRepository;
        this.cinemaRepository = cinemaRepository;
        this.screenRepository = screenRepository;
        this.seatRepository = seatRepository;
        this.showRepository = showRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (adminRepository.findByUsername("admin").isEmpty()) {
            Admin admin = new Admin();
            admin.setUsername("admin");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            adminRepository.save(admin);
        }

        if (movieRepository.count() > 0) return; // already seeded

        List<Movie> movies = new ArrayList<>();
        movies.add(movie("Interstellar Horizon", "A crew ventures through a wormhole to save humanity.",
                "Sci-Fi", "English", 169, LocalDate.now().minusDays(10), 8.7, MovieStatus.NOW_SHOWING));
        movies.add(movie("The Last Vendetta", "A detective hunts a killer across a neon-lit city.",
                "Thriller", "English", 128, LocalDate.now().minusDays(5), 7.9, MovieStatus.NOW_SHOWING));
        movies.add(movie("Ratham", "An emotional family drama set in rural Tamil Nadu.",
                "Drama", "Tamil", 145, LocalDate.now().minusDays(20), 8.2, MovieStatus.NOW_SHOWING));
        movies.add(movie("Galactic Squad", "A team of heroes defends Earth from an alien invasion.",
                "Action", "English", 138, LocalDate.now().minusDays(2), 7.5, MovieStatus.NOW_SHOWING));
        movies.add(movie("Whispering Woods", "A cozy animated adventure for the whole family.",
                "Animation", "English", 98, LocalDate.now().minusDays(15), 8.0, MovieStatus.NOW_SHOWING));
        movies.add(movie("Nadhi", "A gripping tale of survival along a flooding river.",
                "Drama", "Tamil", 132, LocalDate.now().minusDays(7), 7.8, MovieStatus.NOW_SHOWING));
        movies.add(movie("Midnight Protocol", "A hacker uncovers a conspiracy that threatens the world.",
                "Thriller", "English", 121, LocalDate.now().plusDays(14), 0.0, MovieStatus.COMING_SOON));
        movies.add(movie("Starlight Serenade", "A musical romance spanning two decades.",
                "Romance", "Hindi", 152, LocalDate.now().plusDays(21), 0.0, MovieStatus.COMING_SOON));
        movies = movieRepository.saveAll(movies);

        Cinema c1 = cinema("PVR Cinemas", "OMR Road", "Chennai");
        Cinema c2 = cinema("INOX Prime", "Anna Nagar", "Chennai");
        Cinema c3 = cinema("Sathyam Cinemas", "Royapettah", "Chennai");
        List<Cinema> cinemas = cinemaRepository.saveAll(List.of(c1, c2, c3));

        List<Screen> allScreens = new ArrayList<>();
        for (Cinema cinema : cinemas) {
            allScreens.add(screen(cinema, "Screen 1", "2D", 6, 10));
            allScreens.add(screen(cinema, "Screen 2", "IMAX", 8, 12));
        }
        allScreens = screenRepository.saveAll(allScreens);

        for (Screen screen : allScreens) {
            List<Seat> seats = new ArrayList<>();
            char[] rows = "ABCDEFGH".toCharArray();
            for (int r = 0; r < screen.getRowsCount(); r++) {
                for (int n = 1; n <= screen.getSeatsPerRow(); n++) {
                    Seat seat = new Seat();
                    seat.setRow(String.valueOf(rows[r]));
                    seat.setNumber(n);
                    seat.setScreen(screen);
                    seat.setSeatType(r >= screen.getRowsCount() - 2 ? SeatType.PREMIUM : SeatType.REGULAR);
                    seats.add(seat);
                }
            }
            seatRepository.saveAll(seats);
        }

        LocalTime[] slots = { LocalTime.of(10, 30), LocalTime.of(14, 15), LocalTime.of(19, 30) };
        String[] formats = { "2D", "2D", "IMAX" };
        BigDecimal[] prices = { new BigDecimal("180"), new BigDecimal("220"), new BigDecimal("320") };

        List<Show> shows = new ArrayList<>();
        int movieIndex = 0;
        for (Movie movie : movieRepository.findAll()) {
            if (movie.getStatus() != MovieStatus.NOW_SHOWING) continue;
            for (int d = 0; d < 4; d++) {
                LocalDate date = LocalDate.now().plusDays(d);
                Screen screen = allScreens.get(movieIndex % allScreens.size());
                for (int s = 0; s < slots.length; s++) {
                    Show show = new Show();
                    show.setMovie(movie);
                    show.setScreen(screen);
                    show.setShowDate(date);
                    show.setStartTime(slots[s]);
                    show.setEndTime(slots[s].plusMinutes(movie.getDurationMinutes() == null ? 120 : movie.getDurationMinutes()));
                    show.setFormat("IMAX".equals(screen.getScreenType()) ? "IMAX" : formats[s]);
                    show.setTicketPrice(prices[s]);
                    shows.add(show);
                }
            }
            movieIndex++;
        }
        showRepository.saveAll(shows);
    }

    private Movie movie(String title, String desc, String genre, String lang, int duration,
                         LocalDate releaseDate, double rating, MovieStatus status) {
        Movie m = new Movie();
        m.setTitle(title);
        m.setDescription(desc);
        m.setGenre(genre);
        m.setLanguage(lang);
        m.setDurationMinutes(duration);
        m.setReleaseDate(releaseDate);
        m.setRating(rating);
        m.setStatus(status);
        m.setPosterUrl("https://picsum.photos/seed/" + title.hashCode() + "/400/600");
        m.setBackdropUrl("https://picsum.photos/seed/" + title.hashCode() + "b/1600/700");
        m.setCast("Sample Cast A, Sample Cast B, Sample Cast C");
        return m;
    }

    private Cinema cinema(String name, String address, String city) {
        Cinema c = new Cinema();
        c.setName(name);
        c.setAddress(address);
        c.setCity(city);
        return c;
    }

    private Screen screen(Cinema cinema, String name, String type, int rows, int seatsPerRow) {
        Screen s = new Screen();
        s.setCinema(cinema);
        s.setName(name);
        s.setScreenType(type);
        s.setRowsCount(rows);
        s.setSeatsPerRow(seatsPerRow);
        return s;
    }
}
