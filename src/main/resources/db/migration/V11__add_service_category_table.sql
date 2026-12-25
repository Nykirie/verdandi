CREATE TABLE service_category
(
  id         UUID        NOT NULL,
  version    BIGINT      NOT NULL DEFAULT 0,
  studio_id  UUID        NOT NULL,
  name       VARCHAR(50) NOT NULL,
  sort_order INTEGER     NOT NULL,
  CONSTRAINT pk_service_category PRIMARY KEY (id),
  CONSTRAINT fk_service_category_studio FOREIGN KEY (studio_id) REFERENCES studio (id)
);

CREATE UNIQUE INDEX uc_service_category_studio_name ON service_category (studio_id, lower(name));

-- the names typed on the services so far become categories, in the order they were shown
INSERT INTO service_category (id, studio_id, name, sort_order)
SELECT gen_random_uuid(), studio_id, min(category),
       row_number() OVER (PARTITION BY studio_id ORDER BY min(sort_order))
FROM service
WHERE category IS NOT NULL
GROUP BY studio_id, lower(category);

ALTER TABLE service
  ADD COLUMN category_id UUID,
  ADD CONSTRAINT fk_service_category FOREIGN KEY (category_id)
    REFERENCES service_category (id) ON DELETE SET NULL;

UPDATE service s
SET category_id = c.id
FROM service_category c
WHERE c.studio_id = s.studio_id
  AND lower(c.name) = lower(s.category);

ALTER TABLE service
  DROP COLUMN category;

CREATE INDEX ix_service_category_id ON service (category_id);
