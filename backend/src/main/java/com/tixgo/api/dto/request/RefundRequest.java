package com.tixgo.api.dto.request;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class RefundRequest {
    private String bookingCode;
    private BigDecimal amount;
}
