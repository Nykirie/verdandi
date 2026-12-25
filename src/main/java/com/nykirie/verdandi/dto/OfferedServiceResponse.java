package com.nykirie.verdandi.dto;

import com.nykirie.verdandi.entity.OfferedService;

import java.math.BigDecimal;
import java.util.UUID;

public record OfferedServiceResponse(UUID id, String name, String description, UUID categoryId,
                                     int durationMin, int bufferMin, BigDecimal price,
                                     boolean active, int sortOrder) {

    public static OfferedServiceResponse from(OfferedService service) {
        return new OfferedServiceResponse(service.getId(), service.getName(), service.getDescription(),
            service.getCategoryId(),
            service.getDurationMin(),
            service.getBufferMin(), service.getPrice(), service.isActive(), service.getSortOrder());
    }
}
