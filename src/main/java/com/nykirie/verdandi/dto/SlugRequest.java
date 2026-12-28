package com.nykirie.verdandi.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** What the address of a page is made of. */
public record SlugRequest(@NotBlank @Size(max = 100) String studioName) {
}
