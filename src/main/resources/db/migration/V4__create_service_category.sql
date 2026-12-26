CREATE TABLE service_category
(
  id         UUID        NOT NULL,
  version    BIGINT      NOT NULL DEFAULT 0,
  studio_id  UUID        NOT NULL,
  name       VARCHAR(50) NOT NULL,
  sort_order INTEGER     NOT NULL,
  active     BOOLEAN     NOT NULL DEFAULT TRUE,
  CONSTRAINT pk_service_category PRIMARY KEY (id),
  CONSTRAINT fk_service_category_studio FOREIGN KEY (studio_id) REFERENCES studio (id)
);

-- one studio cannot have the same name twice, whatever the letter case
CREATE UNIQUE INDEX uc_service_category_studio_name ON service_category (studio_id, lower(name));
