package com.tixgo.api.dto.request;

import lombok.Data;

@Data
public class PassengerDTO {
    private String name;
    private String identityNumber;
    private Integer age;
    private String seatNumber;
}
