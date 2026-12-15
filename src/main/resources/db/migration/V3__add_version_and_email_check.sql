ALTER TABLE app_user
  ADD version BIGINT NOT NULL DEFAULT 0;
ALTER TABLE app_user
  ADD CONSTRAINT ck_app_user_email_lower CHECK (email = lower(email));
