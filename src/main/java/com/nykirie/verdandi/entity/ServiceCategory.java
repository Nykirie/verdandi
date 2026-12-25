package com.nykirie.verdandi.entity;

import com.nykirie.verdandi.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

/** The specialist's own group of services, e.g. "Manicure". */
@Getter
@Setter
@Entity
@Table(name = "service_category")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ServiceCategory extends BaseEntity {

    @Setter(AccessLevel.NONE)
    @NotNull
    @Column(nullable = false, updatable = false)
    private UUID studioId;

    @NotNull
    @Column(length = 50)
    private String name;

    private int sortOrder;

    /** A hidden category, with everything in it, is not shown to clients. */
    private boolean active = true;

    public ServiceCategory(UUID studioId, String name, int sortOrder) {
        this.studioId = studioId;
        this.name = name;
        this.sortOrder = sortOrder;
    }
}
