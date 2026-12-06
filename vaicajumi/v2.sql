SELECT pasutijumi.id, -- Atlasa pasūtījuma numuru.
       pasutijumi.klients, -- Atlasa klienta vārdu.
       COALESCE(SUM(pasutijuma_rindas.daudzums * pasutijuma_rindas.cena_centi), 0) AS kopsumma_centi -- Saskaita daudzuma un saglabātās cenas reizinājumus; bez rindām atgriež 0.
FROM pasutijumi -- Datus iegūst no pasūtījumu tabulas.
LEFT JOIN pasutijuma_rindas -- Pievieno pasūtījuma rindas, saglabājot arī pasūtījumus bez rindām.
    ON pasutijuma_rindas.pasutijuma_id = pasutijumi.id -- Katru rindu sasaista ar tās pasūtījumu.
GROUP BY pasutijumi.id, pasutijumi.klients -- Kopsummu aprēķina atsevišķi katram pasūtījumam.
ORDER BY pasutijumi.id ASC; -- Kārto pēc pasūtījuma numura augošā secībā.
