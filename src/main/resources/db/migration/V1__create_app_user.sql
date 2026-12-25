-- Accounts. Moments are stored as timestamptz (UTC).
CREATE TABLE app_user
(
  id                 UUID         NOT NULL,
  version            BIGINT       NOT NULL DEFAULT 0,
  email              VARCHAR(255) NOT NULL,
  password_hash      VARCHAR(255) NOT NULL,
  role               VARCHAR(255) NOT NULL,
  subscription_plan  VARCHAR(255) NOT NULL,
  is_active_account  BOOLEAN      NOT NULL,
  create_date        TIMESTAMPTZ,
  last_modified_date TIMESTAMPTZ,
  last_modified_by   VARCHAR(255),
  CONSTRAINT pk_app_user PRIMARY KEY (id),
  CONSTRAINT uc_app_user_email UNIQUE (email),
  CONSTRAINT ck_app_user_email_lower CHECK (email = lower(email))
);
