package com.nykirie.verdandi.common.error;

import org.springframework.http.HttpStatus;

import java.time.Instant;
import java.util.List;

/**
 * The only error body returned by JSON endpoints. Clients depend on {@code code}, never on {@code message}.
 */
public record ApiError(
    Instant timestamp,
    int status,
    String code,
    String message,
    String path,
    List<FieldError> fieldErrors) {

    public ApiError {
        fieldErrors = List.copyOf(fieldErrors);
    }

    public record FieldError(String field, String message) {
    }

    public static ApiError of(HttpStatus status, String code, String message, String path) {
        return of(status, code, message, path, List.of());
    }

    public static ApiError of(HttpStatus status, String code, String message, String path,
                              List<FieldError> fieldErrors) {
        return new ApiError(Instant.now(), status.value(), code, message, path,
            fieldErrors);
    }
}
