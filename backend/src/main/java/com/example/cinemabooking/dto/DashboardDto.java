package com.example.cinemabooking.dto;
import java.math.BigDecimal;

public class DashboardDto {
    private long totalMovies;
    private long totalCinemas;
    private long todaysShows;
    private long todaysBookings;
    private BigDecimal todaysRevenue;
    private long totalBookings;

    public long getTotalMovies() { return totalMovies; }
    public void setTotalMovies(long totalMovies) { this.totalMovies = totalMovies; }
    public long getTotalCinemas() { return totalCinemas; }
    public void setTotalCinemas(long totalCinemas) { this.totalCinemas = totalCinemas; }
    public long getTodaysShows() { return todaysShows; }
    public void setTodaysShows(long todaysShows) { this.todaysShows = todaysShows; }
    public long getTodaysBookings() { return todaysBookings; }
    public void setTodaysBookings(long todaysBookings) { this.todaysBookings = todaysBookings; }
    public BigDecimal getTodaysRevenue() { return todaysRevenue; }
    public void setTodaysRevenue(BigDecimal todaysRevenue) { this.todaysRevenue = todaysRevenue; }
    public long getTotalBookings() { return totalBookings; }
    public void setTotalBookings(long totalBookings) { this.totalBookings = totalBookings; }
}
