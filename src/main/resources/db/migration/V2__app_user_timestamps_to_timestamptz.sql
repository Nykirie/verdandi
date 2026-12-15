-- Moments are stored as timestamptz (UTC). The V1 columns were TIMESTAMP WITHOUT TIME ZONE;
-- existing values were written as UTC instants, so they are interpreted as UTC here.
ALTER TABLE app_user
  ALTER COLUMN create_date TYPE TIMESTAMP WITH TIME ZONE USING create_date AT TIME ZONE 'UTC',
  ALTER COLUMN last_modified_date TYPE TIMESTAMP WITH TIME ZONE USING last_modified_date AT TIME ZONE 'UTC';
