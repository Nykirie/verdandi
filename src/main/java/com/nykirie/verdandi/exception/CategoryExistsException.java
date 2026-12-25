package com.nykirie.verdandi.exception;

import org.springframework.http.HttpStatus;

public class CategoryExistsException extends ApiException {
    public CategoryExistsException() {
        super(HttpStatus.CONFLICT, "CATEGORY_EXISTS", "You already have a category with this name.");
    }
}
