SELECT edieni.nosaukums, -- Atlasa ēdiena nosaukumu.
       SUM(pasutijuma_rindas.daudzums) AS pardots -- Saskaita pasūtījumos norādīto ēdiena vienību daudzumu.
FROM edieni -- Datus iegūst no ēdienu tabulas.
JOIN pasutijuma_rindas -- Pievieno pasūtījuma rindas; iekļauj tikai pasūtītos ēdienus.
    ON pasutijuma_rindas.ediena_id = edieni.id -- Katru pasūtījuma rindu sasaista ar attiecīgo ēdienu.
GROUP BY edieni.id, edieni.nosaukums -- Pārdoto daudzumu aprēķina atsevišķi katram ēdienam.
ORDER BY pardots DESC, edieni.nosaukums ASC -- Kārto pēc daudzuma dilstoši, vienādus rezultātus pēc nosaukuma augoši.
LIMIT 3; -- Atgriež tikai pirmos trīs ēdienus.
