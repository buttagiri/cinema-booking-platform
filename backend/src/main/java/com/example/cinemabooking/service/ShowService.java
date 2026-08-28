package com.example.cinemabooking.service;

import com.example.cinemabooking.dto.ShowDto;
import com.example.cinemabooking.entity.Show;
import com.example.cinemabooking.exception.ApiException;
import com.example.cinemabooking.repository.ShowRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ShowService {
    private final ShowRepository showRepository;

    public ShowService(ShowRepository showRepository) {
        this.showRepository = showRepository;
    }

    public List<ShowDto> getShowsForMovie(Long movieId, LocalDate date) {
        List<Show> shows = (date != null)
                ? showRepository.findByMovieIdAndShowDateAndActiveTrue(movieId, date)
                : showRepository.findByMovieIdAndActiveTrue(movieId);
        return shows.stream()
                .sorted(Comparator.comparing(Show::getShowDate).thenComparing(Show::getStartTime))
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public ShowDto getShowDtoById(Long id) {
        return toDto(getById(id));
    }

    public Show getById(Long id) {
        return showRepository.findById(id)
                .filter(Show::isActive)
                .orElseThrow(() -> new ApiException("Show not found", HttpStatus.NOT_FOUND));
    }

    public List<Show> getAllForAdmin() {
        return showRepository.findAll();
    }

    public Show create(Show show) {
        validateNoOverlap(show, null);
        return showRepository.save(show);
    }

    public Show update(Long id, Show updated) {
        Show show = showRepository.findById(id)
                .orElseThrow(() -> new ApiException("Show not found", HttpStatus.NOT_FOUND));
        updated.setId(id);
        validateNoOverlap(updated, id);
        show.setMovie(updated.getMovie());
        show.setScreen(updated.getScreen());
        show.setShowDate(updated.getShowDate());
        show.setStartTime(updated.getStartTime());
        show.setEndTime(updated.getEndTime());
        show.setTicketPrice(updated.getTicketPrice());
        show.setFormat(updated.getFormat());
        return showRepository.save(show);
    }

    public void deactivate(Long id) {
        Show show = showRepository.findById(id)
                .orElseThrow(() -> new ApiException("Show not found", HttpStatus.NOT_FOUND));
        show.setActive(false);
        showRepository.save(show);
    }

    private void validateNoOverlap(Show show, Long excludeId) {
        List<Show> existing = showRepository.findByScreenIdAndShowDateAndActiveTrue(
                show.getScreen().getId(), show.getShowDate());
        for (Show other : existing) {
            if (excludeId != null && other.getId().equals(excludeId)) continue;
            boolean overlaps = show.getStartTime().isBefore(other.getEndTime())
                    && other.getStartTime().isBefore(show.getEndTime());
            if (overlaps) {
                throw new ApiException("Show timing overlaps with an existing show on this screen", HttpStatus.CONFLICT);
            }
        }
    }

    private ShowDto toDto(Show show) {
        ShowDto dto = new ShowDto();
        dto.setShowId(show.getId());
        dto.setMovieId(show.getMovie().getId());
        dto.setMovieTitle(show.getMovie().getTitle());
        dto.setMoviePosterUrl(show.getMovie().getPosterUrl());
        dto.setMovieDurationMinutes(show.getMovie().getDurationMinutes());
        dto.setScreenId(show.getScreen().getId());
        dto.setScreenName(show.getScreen().getName());
        dto.setCinemaId(show.getScreen().getCinema().getId());
        dto.setCinemaName(show.getScreen().getCinema().getName());
        dto.setCinemaCity(show.getScreen().getCinema().getCity());
        dto.setShowDate(show.getShowDate());
        dto.setStartTime(show.getStartTime());
        dto.setEndTime(show.getEndTime());
        dto.setFormat(show.getFormat());
        dto.setTicketPrice(show.getTicketPrice());
        return dto;
    }
}
