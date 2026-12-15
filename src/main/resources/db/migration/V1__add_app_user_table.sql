CREATE TABLE app_user
(
  id                 UUID         NOT NULL,
  email              VARCHAR(255) NOT NULL,
  password_hash      VARCHAR(255) NOT NULL,
  role               VARCHAR(255) NOT NULL,
  subscription_plan  VARCHAR(255) NOT NULL,
  is_active_account  BOOLEAN      NOT NULL,
  create_date        TIMESTAMP WITHOUT TIME ZONE,
  last_modified_date TIMESTAMP WITHOUT TIME ZONE,
  last_modified_by   VARCHAR(255),
  CONSTRAINT pk_app_user PRIMARY KEY (id)
);

ALTER TABLE app_user
  ADD CONSTRAINT uc_app_user_email UNIQUE (email);
