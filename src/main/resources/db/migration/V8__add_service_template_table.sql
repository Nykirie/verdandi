CREATE TABLE service_template
(
  id            UUID           NOT NULL,
  version       BIGINT         NOT NULL DEFAULT 0,
  profession_id UUID           NOT NULL,
  name          VARCHAR(100)   NOT NULL,
  duration_min  INTEGER        NOT NULL,
  price         NUMERIC(10, 2) NOT NULL,
  sort_order    INTEGER        NOT NULL,
  CONSTRAINT pk_service_template PRIMARY KEY (id),
  CONSTRAINT fk_service_template_profession FOREIGN KEY (profession_id) REFERENCES profession (id),
  CONSTRAINT ck_service_template_duration CHECK (duration_min > 0),
  CONSTRAINT ck_service_template_price CHECK (price >= 0)
);

CREATE INDEX ix_service_template_profession_id ON service_template (profession_id);

-- Sample values only (prices in EUR): the specialist edits them during onboarding.
INSERT INTO service_template (id, profession_id, name, duration_min, price, sort_order)
SELECT gen_random_uuid(), p.id, t.name, t.duration_min, t.price, t.sort_order
FROM (VALUES ('NAILS', 'Manicure with gel polish', 60, 25.00, 1),
             ('NAILS', 'Gel nail extensions', 120, 45.00, 2),
             ('NAILS', 'Pedicure', 60, 30.00, 3),
             ('HAIR', 'Haircut and blow-dry', 60, 30.00, 1),
             ('HAIR', 'Hair colouring', 120, 60.00, 2),
             ('HAIR', 'Blow-dry styling', 45, 20.00, 3),
             ('BARBER', 'Haircut', 30, 15.00, 1),
             ('BARBER', 'Beard trim', 30, 10.00, 2),
             ('BARBER', 'Haircut and beard', 60, 22.00, 3),
             ('BEAUTY', 'Facial cleansing', 60, 40.00, 1),
             ('BEAUTY', 'Eyebrow shaping', 30, 12.00, 2),
             ('BEAUTY', 'Lash lift', 60, 30.00, 3),
             ('MASSAGE', 'Classic massage', 60, 35.00, 1),
             ('MASSAGE', 'Back massage', 30, 20.00, 2),
             ('MASSAGE', 'Relaxing massage', 90, 50.00, 3),
             ('FITNESS', 'Personal training', 60, 25.00, 1),
             ('FITNESS', 'Training for two', 60, 35.00, 2),
             ('FITNESS', 'First consultation', 30, 0.00, 3),
             ('OTHER', 'Consultation', 30, 0.00, 1),
             ('OTHER', 'Appointment', 60, 30.00, 2)
     ) AS t (profession_code, name, duration_min, price, sort_order)
       JOIN profession p ON p.code = t.profession_code;
