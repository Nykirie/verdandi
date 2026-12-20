package com.nykirie.verdandi.dto;

import com.nykirie.verdandi.entity.Profession;

import java.util.UUID;

public record ProfessionResponse(UUID professionId, String name, boolean isActive) {

    public static ProfessionResponse from(Profession profession) {
        return new ProfessionResponse(profession.getId(), profession.getName(), profession.isActive());
    }
}
