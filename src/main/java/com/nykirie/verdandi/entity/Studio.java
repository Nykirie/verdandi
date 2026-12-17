package com.nykirie.verdandi.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UuidGenerator;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;

@Getter
@Entity
@Table(name = "studio")
@EntityListeners(AuditingEntityListener.class)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Studio {
    @Version
    private Long version;

    @Id
    @UuidGenerator(style = UuidGenerator.Style.TIME)
    private UUID id;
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

    @CreatedDate
    @Column(updatable = false)
    private Instant createDate;

    @LastModifiedDate
    private Instant lastModifiedDate;

    @LastModifiedBy
    private String lastModifiedBy;

    public Studio(String slug, UUID ownerId, String name, UUID professionId) {
        this.slug = slug;
        this.ownerId = ownerId;
        this.name = name;
        this.professionId = professionId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        return id != null && id.equals(((Studio) o).id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
