CREATE TABLE studio
(
  id                 UUID         NOT NULL,
  version            BIGINT       NOT NULL DEFAULT 0,
  owner_id           UUID         NOT NULL,
  slug               VARCHAR(50)  NOT NULL,
  name               VARCHAR(100) NOT NULL,
  profession_id      UUID         NOT NULL,
  create_date        TIMESTAMPTZ,
  last_modified_date TIMESTAMPTZ,
  last_modified_by   VARCHAR(255),
  CONSTRAINT pk_studio PRIMARY KEY (id),
  CONSTRAINT fk_studio_app_user FOREIGN KEY (owner_id) REFERENCES app_user (id),
  CONSTRAINT fk_studio_profession FOREIGN KEY (profession_id) REFERENCES profession (id),
  CONSTRAINT uc_studio_slug UNIQUE (slug),
  CONSTRAINT ck_studio_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
