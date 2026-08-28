package com.example.cinemabooking.dto;

public class SeatDto {
    private Long seatId;
    private String row;
    private Integer number;
    private String label;
    private String seatType;
    private String status; // AVAILABLE, BOOKED, RESERVED
    private java.math.BigDecimal price;

    public Long getSeatId() { return seatId; }
    public void setSeatId(Long seatId) { this.seatId = seatId; }
    public String getRow() { return row; }
    public void setRow(String row) { this.row = row; }
    public Integer getNumber() { return number; }
    public void setNumber(Integer number) { this.number = number; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public String getSeatType() { return seatType; }
    public void setSeatType(String seatType) { this.seatType = seatType; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public java.math.BigDecimal getPrice() { return price; }
    public void setPrice(java.math.BigDecimal price) { this.price = price; }
}
