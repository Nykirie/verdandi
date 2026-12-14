package com.nykirie.verdandi.common.error;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Base for domain exceptions that map straight to an {@link ApiError}.
 */
@Getter
public abstract class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final String code;

    protected ApiException(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

}
