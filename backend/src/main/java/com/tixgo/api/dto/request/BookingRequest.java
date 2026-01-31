package com.tixgo.api.dto.request;

import lombok.Data;
import java.util.List;

@Data
public class BookingRequest {
    private Long scheduleId;
    private List<PassengerDTO> passengers;
    // Promo code field removed
}
