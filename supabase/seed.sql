-- Mock 50 Delhi complaints seeded (Rohini/CP/Karol Bagh)

DO $$ 
DECLARE
    descriptions text[] := ARRAY[
        'Rohini flooded roads urgent, water entering homes',
        'CP potholes, extreme danger for bikers',
        'Karol Bagh powercut since 6 hours',
        'Garbage dump near Rohini Sec 22 is overflowing',
        'Street lights not working in Connaught Place inner circle',
        'Sewer blockage in Karol Bagh market area',
        'Stray dog menace in Rohini Sector 15',
        'Illegal parking blocking main road in Karol Bagh',
        'Water supply completely stopped in CP area',
        'Potholes on main road near Rohini Court'
    ];
    categories text[] := ARRAY['Water Supply', 'Roads', 'Electricity', 'Sanitation', 'Street Lights', 'Sewer', 'Animal Control', 'Traffic', 'Water Supply', 'Roads'];
    departments text[] := ARRAY['DJB', 'MCD', 'BSES', 'MCD', 'NDMC', 'MCD', 'MCD', 'Delhi Traffic Police', 'NDMC', 'PWD'];
    priorities text[] := ARRAY['HIGH🔴', 'HIGH🔴', 'HIGH🔴', 'MED🟡', 'MED🟡', 'HIGH🔴', 'LOW🟢', 'MED🟡', 'HIGH🔴', 'MED🟡'];
    lat_ranges float[] := ARRAY[28.7, 28.63, 28.65]; -- Rohini, CP, Karol Bagh
    lng_ranges float[] := ARRAY[77.1, 77.21, 77.19];
    
    i INT;
    desc_idx INT;
    loc_idx INT;
    lat FLOAT;
    lng FLOAT;
BEGIN
    -- Seed an initial specific complaint for the demo
    INSERT INTO complaints (description, category, priority, priority_score, status, location_lat, location_lng, department)
    VALUES (
        'Rohini flooded roads urgent',
        'Water Supply',
        'HIGH🔴',
        8.7,
        'PENDING',
        28.7402,
        77.1166,
        'DJB'
    );

    FOR i IN 2..50 LOOP
        desc_idx := (random() * 9 + 1)::INT;
        loc_idx := (random() * 2 + 1)::INT;
        
        lat := lat_ranges[loc_idx] + (random() * 0.05 - 0.025);
        lng := lng_ranges[loc_idx] + (random() * 0.05 - 0.025);

        INSERT INTO complaints (description, category, priority, priority_score, status, location_lat, location_lng, department)
        VALUES (
            descriptions[desc_idx],
            categories[desc_idx],
            priorities[desc_idx],
            ROUND((random() * 5 + 4)::numeric, 1), -- random score between 4.0 and 9.0
            CASE WHEN random() > 0.8 THEN 'RESOLVED' WHEN random() > 0.5 THEN 'IN PROGRESS' ELSE 'PENDING' END,
            lat,
            lng,
            departments[desc_idx]
        );
    END LOOP;
END $$;
