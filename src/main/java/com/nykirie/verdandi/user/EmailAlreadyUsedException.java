package com.nykirie.verdandi.user;

import com.nykirie.verdandi.common.error.ApiException;
import org.springframework.http.HttpStatus;

public class EmailAlreadyUsedException extends ApiException {

    public EmailAlreadyUsedException(String message) {
        super(HttpStatus.CONFLICT, "EMAIL_ALREADY_USED", message);
    }
}
