package com.nykirie.verdandi.exception;

import org.springframework.http.HttpStatus;

public class StudioNotFoundException extends ApiException {
    public StudioNotFoundException() {
        super(HttpStatus.NOT_FOUND, "STUDIO_NOT_FOUND", "Studio not found!");
    }
}
