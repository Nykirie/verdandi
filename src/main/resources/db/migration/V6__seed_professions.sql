INSERT INTO profession (id, code, name_bg, name_en, sort_order)
VALUES (gen_random_uuid(), 'NAILS', 'Маникюр и педикюр', 'Nails', 1),
       (gen_random_uuid(), 'HAIR', 'Фризьорски услуги', 'Hair', 2),
       (gen_random_uuid(), 'BARBER', 'Бръснарски услуги', 'Barber', 3),
       (gen_random_uuid(), 'BEAUTY', 'Козметични процедури', 'Beauty treatments', 4),
       (gen_random_uuid(), 'MASSAGE', 'Масаж', 'Massage', 5),
       (gen_random_uuid(), 'FITNESS', 'Фитнес тренировки', 'Fitness training', 6),
       (gen_random_uuid(), 'OTHER', 'Друго', 'Other', 99);
