package com.nykirie.verdandi.dto;

import com.nykirie.verdandi.entity.StudioTheme;
import jakarta.validation.constraints.NotNull;

public record UpdateThemeRequest(@NotNull StudioTheme theme) {
}
