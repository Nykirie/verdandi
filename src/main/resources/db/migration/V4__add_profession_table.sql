CREATE TABLE profession
(
  id         UUID         NOT NULL,
  version    BIGINT       NOT NULL DEFAULT 0,
  code       VARCHAR(50)  NOT NULL,
  name VARCHAR(100) NOT NULL,
  active     BOOLEAN      NOT NULL DEFAULT TRUE,
  CONSTRAINT pk_profession PRIMARY KEY (id),
  CONSTRAINT uc_profession_code UNIQUE (code),
  CONSTRAINT ck_profession_code_format CHECK (code ~ '^[A-Z0-9]+(_[A-Z0-9]+)*$')
);
