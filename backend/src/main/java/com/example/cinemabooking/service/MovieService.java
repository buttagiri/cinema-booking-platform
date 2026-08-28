package com.example.cinemabooking.service;

import com.example.cinemabooking.entity.Movie;
import com.example.cinemabooking.exception.ApiException;
import com.example.cinemabooking.repository.MovieRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MovieService {
    private final MovieRepository movieRepository;

    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public List<Movie> getAllActive() {
        return movieRepository.findByActiveTrue();
    }

    public Movie getById(Long id) {
        return movieRepository.findById(id)
                .filter(Movie::isActive)
                .orElseThrow(() -> new ApiException("Movie not found", HttpStatus.NOT_FOUND));
    }

    public List<Movie> getAllForAdmin() {
        return movieRepository.findAll();
    }

    public Movie create(Movie movie) {
        return movieRepository.save(movie);
    }

    public Movie update(Long id, Movie updated) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ApiException("Movie not found", HttpStatus.NOT_FOUND));
        movie.setTitle(updated.getTitle());
        movie.setDescription(updated.getDescription());
        movie.setGenre(updated.getGenre());
        movie.setLanguage(updated.getLanguage());
        movie.setDurationMinutes(updated.getDurationMinutes());
        movie.setReleaseDate(updated.getReleaseDate());
        movie.setRating(updated.getRating());
        movie.setPosterUrl(updated.getPosterUrl());
        movie.setBackdropUrl(updated.getBackdropUrl());
        movie.setCast(updated.getCast());
        movie.setStatus(updated.getStatus());
        return movieRepository.save(movie);
    }

    public void deactivate(Long id) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ApiException("Movie not found", HttpStatus.NOT_FOUND));
        movie.setActive(false);
        movieRepository.save(movie);
    }
}
