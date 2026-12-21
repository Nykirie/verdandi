package com.nykirie.verdandi.exception;

import org.springframework.http.HttpStatus;

public class InvalidProfessionException extends ApiException {

    public InvalidProfessionException(String message) {
        super(HttpStatus.BAD_REQUEST, "INVALID_PROFESSION", message);
    }
}
