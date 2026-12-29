ALTER TABLE studio
  ADD CONSTRAINT uc_studio_owner_id UNIQUE (owner_id);
