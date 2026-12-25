package com.nykirie.verdandi.dto;

import com.nykirie.verdandi.entity.ServiceTemplate;

import java.math.BigDecimal;
import java.util.UUID;

public record ServiceTemplateResponse(UUID id, String name, int durationMin, BigDecimal price) {

    public static ServiceTemplateResponse from(ServiceTemplate template) {
        return new ServiceTemplateResponse(template.getId(), template.getName(), template.getDurationMin(),
            template.getPrice());
    }
}
