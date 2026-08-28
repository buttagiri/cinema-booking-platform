package com.example.cinemabooking.repository;
import com.example.cinemabooking.entity.BookingSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingSeatRepository extends JpaRepository<BookingSeat, Long> {
    List<BookingSeat> findByShowId(Long showId);

    // Only seats tied to bookings that are not cancelled/expired are truly unavailable.
    @org.springframework.data.jpa.repository.Query(
        "select bs from BookingSeat bs where bs.show.id = :showId and bs.booking.status in ('PENDING','CONFIRMED')")
    List<BookingSeat> findActiveByShowId(Long showId);
}
