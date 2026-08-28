package com.example.cinemabooking.repository;
import com.example.cinemabooking.entity.Booking;
import com.example.cinemabooking.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Optional<Booking> findByBookingReference(String bookingReference);
    Optional<Booking> findByBookingReferenceAndCustomerMobile(String bookingReference, String customerMobile);
    List<Booking> findByStatusAndExpiresAtBefore(BookingStatus status, LocalDateTime time);
    List<Booking> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);
    long countByStatus(BookingStatus status);
}
