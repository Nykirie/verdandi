package com.nykirie.verdandi.dto;

import com.nykirie.verdandi.entity.Studio;
import com.nykirie.verdandi.entity.StudioTheme;

import java.util.UUID;

public record StudioResponse(UUID studioId, UUID ownerId, UUID professionId, String slug, String studioName,
                             String specialistName, String phone, String address, String instagram,
                             boolean comesToClient, StudioTheme theme) {

    public static StudioResponse from(Studio studio) {
        return new StudioResponse(studio.getId(),
            studio.getOwnerId(),
            studio.getProfessionId(),
            studio.getSlug(),
            studio.getName(),
            studio.getSpecialistName(),
            studio.getPhone(),
            studio.getAddress(),
            studio.getInstagram(),
            studio.isComesToClient(),
            studio.getTheme());
    }
}
