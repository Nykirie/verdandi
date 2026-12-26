package com.nykirie.verdandi.dto;

import jakarta.validation.constraints.NotNull;

/** Whether clients see the service or category. */
public record VisibilityRequest(@NotNull Boolean isActive) {
}
