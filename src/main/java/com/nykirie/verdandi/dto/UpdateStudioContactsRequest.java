package com.nykirie.verdandi.dto;

import com.nykirie.verdandi.validation.ValidPhone;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateStudioContactsRequest(
    @NotBlank @Size(max = 100) String specialistName,
    @Size(max = 30) String instagram,
    @NotBlank @Size(max = 20) @ValidPhone String phone,
    @Size(max = 200) String address,
    boolean comesToClient
) {
    public UpdateStudioContactsRequest {
        specialistName = blankToNull(specialistName);
        instagram = blankToNull(instagram);
        address = blankToNull(address);
        phone = blankToNull(phone);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }

}
