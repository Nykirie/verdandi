package com.nykirie.verdandi.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public record CreateStudioRequest(
    @NotBlank @Size(max = 100) String studioName,
    @NotNull UUID professionId,
    boolean personalName,
    @Size(max = 50) List<@Valid OfferServiceRequest> services,
    @Valid UpdateStudioContactsRequest contacts) {

    public CreateStudioRequest {
        services = services == null ? List.of() : List.copyOf(services);
    }
}
