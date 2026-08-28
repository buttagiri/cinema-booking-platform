package com.example.cinemabooking.repository;
import com.example.cinemabooking.entity.Cinema;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CinemaRepository extends JpaRepository<Cinema, Long> {
    List<Cinema> findByActiveTrue();
}
