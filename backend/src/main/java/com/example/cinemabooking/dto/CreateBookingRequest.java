package com.example.cinemabooking.dto;
import jakarta.validation.constraints.*;
import java.util.List;

public class CreateBookingRequest {
    @NotNull
    private Long showId;

    @NotEmpty
    private List<Long> seatIds;

    @NotBlank
    private String customerName;

    @NotBlank
    @Pattern(regexp = "^[6-9][0-9]{9}$", message = "Enter a valid 10-digit mobile number")
    private String customerMobile;

    public Long getShowId() { return showId; }
    public void setShowId(Long showId) { this.showId = showId; }
    public List<Long> getSeatIds() { return seatIds; }
    public void setSeatIds(List<Long> seatIds) { this.seatIds = seatIds; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerMobile() { return customerMobile; }
    public void setCustomerMobile(String customerMobile) { this.customerMobile = customerMobile; }
}
