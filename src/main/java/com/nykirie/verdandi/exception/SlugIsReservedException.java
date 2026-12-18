package com.nykirie.verdandi.exception;

import org.springframework.http.HttpStatus;

public class SlugIsReservedException extends ApiException {
    public SlugIsReservedException(String message) {
        super(HttpStatus.CONFLICT, "SLUG_RESERVED", message);
    }
}
