package com.nykirie.verdandi.dto;

import com.nykirie.verdandi.entity.Studio;

import java.util.UUID;

public record StudioResponse(UUID studioId, UUID ownerId, UUID professionId, String slug, String name) {

    public static StudioResponse from(Studio studio) {
        return new StudioResponse(studio.getId(), studio.getOwnerId(), studio.getProfessionId(), studio.getSlug(), studio.getName());
    }
}
