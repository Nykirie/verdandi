package com.nykirie.verdandi.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.UuidGenerator;

import java.util.UUID;

/**
 * What a studio does (nails, hair, massage…). Rows are managed by the admin, so it is a table and not an enum.
 * A profession in use is hidden with {@code active = false} instead of being deleted.
 */
@Getter
@Entity
@Table(name = "profession")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Profession {

    @Version
    private Long version;

    @Id
    @UuidGenerator(style = UuidGenerator.Style.TIME)
    private UUID id;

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

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        return id != null && id.equals(((Profession) o).id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
