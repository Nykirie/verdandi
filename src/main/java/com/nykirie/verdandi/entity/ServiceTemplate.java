package com.nykirie.verdandi.entity;

import com.nykirie.verdandi.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

/** A sample service of a profession, offered to a new studio as a starting point. */
@Getter
@Entity
@Table(name = "service_template")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ServiceTemplate extends BaseEntity {

    @NotNull
    @Column(nullable = false, updatable = false)
    private UUID professionId;

    @NotNull
    private String name;

    @Positive
    private int durationMin;

    @NotNull
    @PositiveOrZero
    @Column(precision = 10, scale = 2)
    private BigDecimal price;

    private int sortOrder;

    public ServiceTemplate(UUID professionId, String name, int durationMin, BigDecimal price, int sortOrder) {
        this.professionId = professionId;
        this.name = name;
        this.durationMin = durationMin;
        this.price = price;
        this.sortOrder = sortOrder;
    }
}
