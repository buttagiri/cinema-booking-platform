package com.example.cinemabooking.repository;
import com.example.cinemabooking.entity.Show;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface ShowRepository extends JpaRepository<Show, Long> {
    List<Show> findByMovieIdAndActiveTrue(Long movieId);
    List<Show> findByMovieIdAndShowDateAndActiveTrue(Long movieId, LocalDate date);
    List<Show> findByScreenIdAndShowDateAndActiveTrue(Long screenId, LocalDate date);
    List<Show> findByShowDate(LocalDate date);
}
