package com.nykirie.verdandi.user;

import com.nykirie.verdandi.common.validations.MaxBytes;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.Locale;

public record RegisterRequest(
    @NotBlank @Email @Size(max = 255) String email,
    @NotBlank @Size(min = 10, max = 72) @MaxBytes(72) String password) {

    public RegisterRequest {
        if (email != null) {
            email = email.strip().toLowerCase(Locale.ROOT);
        }
    }

    @Override
    public String toString() {
        return "RegisterRequest{email='" + email + "'}";
    }
}
