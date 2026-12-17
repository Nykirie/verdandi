CREATE TABLE profession
(
  id         UUID         NOT NULL,
  version    BIGINT       NOT NULL DEFAULT 0,
  code       VARCHAR(50)  NOT NULL,
  name_bg    VARCHAR(100) NOT NULL,
  name_en    VARCHAR(100) NOT NULL,
  active     BOOLEAN      NOT NULL DEFAULT TRUE,
  sort_order INTEGER      NOT NULL DEFAULT 0,
  CONSTRAINT pk_profession PRIMARY KEY (id),
  CONSTRAINT uc_profession_code UNIQUE (code),
  CONSTRAINT ck_profession_code_format CHECK (code ~ '^[A-Z0-9]+(_[A-Z0-9]+)*$')
);
