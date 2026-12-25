package com.nykirie.verdandi.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ServiceCategoryRequest(@NotBlank @Size(max = 50) String name) {
}
