package com.nykirie.verdandi.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

/** All of the studio's services, in the order they should be shown, each with its category. */
public record ReorderServicesRequest(@NotEmpty @Size(max = 500) List<@Valid @NotNull Position> services) {

    /** A {@code null} category means the service has none. */
    public record Position(@NotNull UUID serviceId, UUID categoryId) {
    }
}
