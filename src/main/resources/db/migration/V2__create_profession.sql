CREATE TABLE profession
(
  id         UUID         NOT NULL,
  version    BIGINT       NOT NULL DEFAULT 0,
  code       VARCHAR(50)  NOT NULL,
  name       VARCHAR(100) NOT NULL,
  active     BOOLEAN      NOT NULL DEFAULT TRUE,
  CONSTRAINT pk_profession PRIMARY KEY (id),
  CONSTRAINT uc_profession_code UNIQUE (code),
  CONSTRAINT ck_profession_code_format CHECK (code ~ '^[A-Z0-9]+(_[A-Z0-9]+)*$')
);

INSERT INTO profession (id, code, name)
VALUES (gen_random_uuid(), 'NAILS', 'Nails technician'),
       (gen_random_uuid(), 'HAIR', 'Hairstylist'),
       (gen_random_uuid(), 'BARBER', 'Barber'),
       (gen_random_uuid(), 'BEAUTY', 'Beauty treatments'),
       (gen_random_uuid(), 'MASSAGE', 'Massage therapist'),
       (gen_random_uuid(), 'FITNESS', 'Fitness trainer'),
       (gen_random_uuid(), 'OTHER', 'Other');
