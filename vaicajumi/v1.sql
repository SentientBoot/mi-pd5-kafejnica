SELECT nosaukums, -- Atlasa ēdiena nosaukumu.
       kategorija, -- Atlasa ēdiena kategoriju.
       cena_centi -- Atlasa ēdiena cenu centos.
FROM edieni -- Datus iegūst no ēdienu tabulas.
WHERE pieejams = 1 -- Iekļauj tikai pieejamos ēdienus.
ORDER BY kategorija ASC, cena_centi ASC; -- Kārto pēc kategorijas un tad pēc cenas augošā secībā.
