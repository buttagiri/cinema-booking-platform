package com.example.cinemabooking.dto;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public class ShowDto {
    private Long showId;
    private Long movieId;
    private String movieTitle;
    private String moviePosterUrl;
    private Integer movieDurationMinutes;
    private Long screenId;
    private String screenName;
    private Long cinemaId;
    private String cinemaName;
    private String cinemaCity;
    private LocalDate showDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private String format;
    private BigDecimal ticketPrice;

    public Long getShowId() { return showId; }
    public void setShowId(Long showId) { this.showId = showId; }
    public Long getMovieId() { return movieId; }
    public void setMovieId(Long movieId) { this.movieId = movieId; }
    public String getMovieTitle() { return movieTitle; }
    public void setMovieTitle(String movieTitle) { this.movieTitle = movieTitle; }
    public String getMoviePosterUrl() { return moviePosterUrl; }
    public void setMoviePosterUrl(String moviePosterUrl) { this.moviePosterUrl = moviePosterUrl; }
    public Integer getMovieDurationMinutes() { return movieDurationMinutes; }
    public void setMovieDurationMinutes(Integer movieDurationMinutes) { this.movieDurationMinutes = movieDurationMinutes; }
    public Long getScreenId() { return screenId; }
    public void setScreenId(Long screenId) { this.screenId = screenId; }
    public String getScreenName() { return screenName; }
    public void setScreenName(String screenName) { this.screenName = screenName; }
    public Long getCinemaId() { return cinemaId; }
    public void setCinemaId(Long cinemaId) { this.cinemaId = cinemaId; }
    public String getCinemaName() { return cinemaName; }
    public void setCinemaName(String cinemaName) { this.cinemaName = cinemaName; }
    public String getCinemaCity() { return cinemaCity; }
    public void setCinemaCity(String cinemaCity) { this.cinemaCity = cinemaCity; }
    public LocalDate getShowDate() { return showDate; }
    public void setShowDate(LocalDate showDate) { this.showDate = showDate; }
    public LocalTime getStartTime() { return startTime; }
    public void setStartTime(LocalTime startTime) { this.startTime = startTime; }
    public LocalTime getEndTime() { return endTime; }
    public void setEndTime(LocalTime endTime) { this.endTime = endTime; }
    public String getFormat() { return format; }
    public void setFormat(String format) { this.format = format; }
    public BigDecimal getTicketPrice() { return ticketPrice; }
    public void setTicketPrice(BigDecimal ticketPrice) { this.ticketPrice = ticketPrice; }
}
