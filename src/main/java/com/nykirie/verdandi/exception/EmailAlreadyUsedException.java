package com.nykirie.verdandi.exception;

import org.springframework.http.HttpStatus;

public class EmailAlreadyUsedException extends ApiException {

    public EmailAlreadyUsedException(String message) {
        super(HttpStatus.CONFLICT, "EMAIL_ALREADY_USED", message);
    }
}
