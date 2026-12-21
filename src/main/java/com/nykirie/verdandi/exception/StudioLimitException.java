package com.nykirie.verdandi.exception;

import org.springframework.http.HttpStatus;

public class StudioLimitException extends ApiException {
    public StudioLimitException(String message) {
        super(HttpStatus.CONFLICT, "STUDIO_LIMIT_REACHED", message);
    }
}
