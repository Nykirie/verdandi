ALTER TABLE studio
  ADD column
    specialist_name VARCHAR(100),
  ADD column
    phone           VARCHAR(20),
  ADD column
    instagram       VARCHAR(30),
  ADD column
    address         VARCHAR(200),
  ADD column
    comes_to_client BOOLEAN NOT NULL DEFAULT FALSE;
