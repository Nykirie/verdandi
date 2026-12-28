package com.nykirie.verdandi.entity;

import com.nykirie.verdandi.entity.base.AuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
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

    @Setter
    @Size(min = 1, max = 100)
    private String specialistName;

    @Setter
    @Size(min = 1, max = 20)
    private String phone;

    @Setter
    @Size(min = 1, max = 30)
    private String instagram;

    @Setter
    @Size(min = 1, max = 200)
    private String address;

    @Setter
    private boolean comesToClient;

    @Setter
    @Enumerated(EnumType.STRING)
    private StudioTheme theme;

    public Studio(UUID ownerId, UUID professionId, String slug, String name) {
        this.slug = slug;
        this.ownerId = ownerId;
        this.name = name;
        this.professionId = professionId;
        this.theme = StudioTheme.FREYA;
    }

}
