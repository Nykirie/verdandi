package com.nykirie.verdandi.entity;

import com.nykirie.verdandi.entity.base.AuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "service")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class OfferedService extends AuditableEntity {

    @Setter(AccessLevel.NONE)
    @NotNull
    @Column(nullable = false, updatable = false)
    private UUID studioId;

    @NotNull
    private String name;

    /** The specialist's own group for the service, e.g. "Manicure"; optional. */
    @Column(length = 50)
    private String category;

    /** What the service includes; optional. */
    @Column(length = 500)
    private String description;

    @Positive
    private int durationMin;

    @PositiveOrZero
    private int bufferMin;

    @NotNull
    @PositiveOrZero
    @Column(precision = 10, scale = 2)
    private BigDecimal price;

    private boolean active;

    private int sortOrder;

    public OfferedService(UUID studioId, String name, int durationMin, int bufferMin, BigDecimal price, int sortOrder) {
        this.studioId = studioId;
        this.name = name;
        this.durationMin = durationMin;
        this.bufferMin = bufferMin;
        this.price = price;
        this.active = true;
        this.sortOrder = sortOrder;
    }
}
