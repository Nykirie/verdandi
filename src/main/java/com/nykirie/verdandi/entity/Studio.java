package com.nykirie.verdandi.entity;

import com.nykirie.verdandi.entity.base.AuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.util.UUID;

@Getter
@Entity
@Table(name = "studio")
@EntityListeners(AuditingEntityListener.class)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Studio extends AuditableEntity {

    @Column(nullable = false)
    private UUID ownerId;

    @Column(unique = true, nullable = false)
    @Size(min = 1, max = 50)
    private String slug;

    @Size(min = 1, max = 100)
    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private UUID professionId;

    public Studio(UUID ownerId, UUID professionId, String slug, String name) {
        this.slug = slug;
        this.ownerId = ownerId;
        this.name = name;
        this.professionId = professionId;
    }

}
