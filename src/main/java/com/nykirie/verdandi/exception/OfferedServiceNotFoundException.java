package com.nykirie.verdandi.exception;

import org.springframework.http.HttpStatus;

public class OfferedServiceNotFoundException extends ApiException {
    public OfferedServiceNotFoundException() {
        super(HttpStatus.NOT_FOUND, "SERVICE_NOT_FOUND", "Service not found.");
    }
}
