package com.nykirie.verdandi.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

/** All of the studio's services, in the order they should be shown. */
public record ReorderServicesRequest(@NotEmpty @Size(max = 500) List<@NotNull UUID> serviceIds) {
}
