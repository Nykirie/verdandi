package com.nykirie.verdandi.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

public record OfferServiceRequest(
    @NotBlank @Size(max = 100) String name,
    @Size(max = 500) String description,
    UUID categoryId,
    @NotNull @Positive Integer durationMin,
    @NotNull @PositiveOrZero Integer bufferMin,
    @NotNull @PositiveOrZero @Digits(integer = 8, fraction = 2) BigDecimal price) {
}
