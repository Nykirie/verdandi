package com.nykirie.verdandi.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record OfferServiceRequest(
    @NotBlank @Size(max = 100) String name,
    @Size(max = 500) String description,
    @Size(max = 50) String category,
    @NotNull @Positive Integer durationMin,
    @NotNull @PositiveOrZero Integer bufferMin,
    @NotNull @PositiveOrZero @Digits(integer = 8, fraction = 2) BigDecimal price) {
}
