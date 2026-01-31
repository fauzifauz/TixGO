package com.tixgo.api.dto.request;

import lombok.Data;

@Data
public class ProfileUpdateRequest {
    private String username;
    private String email;
    private String phoneNumber;
    private String domicile;
    private String profilePicture;
    private String password;
}
