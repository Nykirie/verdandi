package com.nykirie.verdandi.entity;

import com.nykirie.verdandi.entity.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * What a studio does (nails, hair, massage…). Rows are managed by the admin, so it is a table and not an enum.
 * A profession in use is hidden with {@code active = false} instead of being deleted.
 */
@Getter
@Entity
@Table(name = "profession")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Profession extends BaseEntity {

    @Column(nullable = false, unique = true, updatable = false)
    private String code;

    @Setter
    @Column(nullable = false)
    private String name;

    @Setter
    @Column(nullable = false)
    private boolean active;

    public Profession(String code, String name) {
        this.code = code;
        this.name = name;
        this.active = true;
    }
}
