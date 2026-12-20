package com.nykirie.verdandi.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record CreateStudioRequest(
    @NotBlank @Size(max = 100) String studioName,
    @NotNull UUID professionId,
    boolean personalName) {
}
