package com.nykirie.verdandi.exception;

import org.springframework.http.HttpStatus;

public class ServiceListChangedException extends ApiException {
    public ServiceListChangedException() {
        super(HttpStatus.CONFLICT, "SERVICE_LIST_CHANGED", "Your services have changed. Reload and try again.");
    }
}
