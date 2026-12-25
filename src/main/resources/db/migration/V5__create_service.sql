CREATE TABLE service
(
  id                 UUID           NOT NULL,
  version            BIGINT         NOT NULL DEFAULT 0,
  studio_id          UUID           NOT NULL,
  category_id        UUID,
  name               VARCHAR(100)   NOT NULL,
  description        VARCHAR(500),
  duration_min       INTEGER        NOT NULL,
  buffer_min         INTEGER        NOT NULL DEFAULT 0,
  price              NUMERIC(10, 2) NOT NULL,
  active             BOOLEAN        NOT NULL DEFAULT TRUE,
  sort_order         INTEGER        NOT NULL,
  create_date        TIMESTAMPTZ,
  last_modified_date TIMESTAMPTZ,
  last_modified_by   VARCHAR(255),
  CONSTRAINT pk_service PRIMARY KEY (id),
  CONSTRAINT fk_service_studio FOREIGN KEY (studio_id) REFERENCES studio (id),
  -- removing a category keeps its services, without a category
  CONSTRAINT fk_service_category FOREIGN KEY (category_id)
    REFERENCES service_category (id) ON DELETE SET NULL,
  CONSTRAINT ck_service_duration CHECK (duration_min > 0),
  CONSTRAINT ck_service_buffer CHECK (buffer_min >= 0),
  CONSTRAINT ck_service_price CHECK (price >= 0)
);

CREATE INDEX ix_service_studio_id ON service (studio_id);
CREATE INDEX ix_service_category_id ON service (category_id);
