# Atkārtoti izmantojamas uzvedņu veidnes

Izvēlies piemērotu veidni, aizstāj laukus `<...>` ar sava uzdevuma datiem un nokopē aizpildīto uzvedni sarunā ar MI aģentu. Norādi precīzus failu ceļus attiecībā pret projekta mapi. Ja pārbaudei nav vajadzīga testa komanda, laukā `<testa komanda>` ieraksti `nav`.

## 1. Plāns pirms koda

Izmanto, lai pirms izstrādes saprastu risinājumu un vienotos par darba apjomu.

```text
Izlasi AGENTS.md un <prasību fails> sadaļas <sadaļas>.
Izpēti arī šos esošos failus: <faili>.

Uzdevums: <ko vēlos panākt>.

NERAKSTI KODU, nemaini failus un nepalaid testus.
Vispirms uzraksti plānu cilvēkam bez programmēšanas pieredzes:
1. Kuros failos būtu jāveic izmaiņas un ko katrs fails darīs.
2. Kādas funkcijas vai darbības būs vajadzīgas un kā tās sadarbosies.
3. Kā pārbaudīsi ievadītos datus un apstrādāsi kļūdas.
4. Kā risinājums ievēros šos ierobežojumus: <ierobežojumi>.
5. Kā pārbaudīsim rezultātu ar komandu <testa komanda>
   un šiem manuālajiem soļiem: <pārbaudes soļi>.

Ja prasībās kaut kas nav skaidrs, uzdod līdz pieciem konkrētiem jautājumiem.
Neskaidrās prasības neizdomā pats. Koda izstrādi sāc tikai pēc plāna apstiprināšanas.
```

## 2. Jauna funkcionalitāte ar ierobežojumiem un testiem

Izmanto, kad ir skaidrs vēlamais rezultāts un ir atļauts rakstīt kodu.

```text
Izlasi AGENTS.md un <prasību fails> sadaļas <sadaļas>.
Ievies šo funkcionalitāti: <funkcionalitātes apraksts>.

Sagaidāmā darbība:
- Ja <lietotāja darbība vai ievaddati>, tad <sagaidāmais rezultāts>.
- Ja <kļūdas situācija>, tad <sagaidāmais paziņojums vai statusa kods>.

Atļauts izveidot vai mainīt tikai: <faili>.
Nemaināmi faili un mapes: <aizsargātie faili un mapes>.
Atļautās tehnoloģijas un bibliotēkas: <tehnoloģijas un bibliotēkas>.
Citi ierobežojumi: <ierobežojumi>.

Ja nepieciešamas izmaiņas ārpus atļautajiem failiem vai prasības nav skaidras,
vispirms paskaidro situāciju un pajautā. Neveido Git commit un neveic git push.
Pirms katras komandas īsi pasaki, ko tā darīs.

Pēc ieviešanas palaid: <testa komanda>.
Ja tests neizdodas jaunās funkcionalitātes dēļ, labo tikai atļauto lietotnes kodu,
nevis testus, un atkārto attiecīgo pārbaudi.
Manuāli pārbaudāmais: <pārbaudes soļi>.

Beigās īsi uzraksti:
- kurus failus mainīji un ko tie dara;
- kādas pārbaudes palaidi un kādi bija to faktiskie rezultāti;
- ko nevarēji pārbaudīt vai pabeigt un kāpēc;
- kā es pats varu izmēģināt funkcionalitāti.
```

## 3. Precīza izmaiņa vienā failā

Izmanto nelielai, skaidri norobežotai izmaiņai.

```text
Ievēro AGENTS.md. Maini TIKAI failu <fails>.

Pašreizējā situācija: <kas pašlaik notiek>.
Vajadzīgā izmaiņa: <ko tieši mainīt>.
Sagaidāmais rezultāts: <kā tam jādarbojas vai jāizskatās>.

Saglabā nemainītu: <piemēram, klašu nosaukumus, funkciju nosaukumus vai pārējo saturu>.
Citi ierobežojumi: <ierobežojumi>.
Neveic ar uzdevumu nesaistītu pārkārtošanu vai formatēšanu.
Nemaini citus failus, arī testus. Ja ar vienu failu nepietiek,
pirms papildu izmaiņām paskaidro, kāpēc, un pajautā.

Pirms komandas palaišanas pasaki, ko tā darīs.
Pēc izmaiņas palaid: <testa komanda>.
Ja komandai norādīts “nav”, testus nepalaid un pasaki, ka tie netika palaisti.
Manuālās pārbaudes soļi: <pārbaudes soļi>.

Beigās parādi mainīto rindu numurus un attiecīgos fragmentus vai izmaiņu salīdzinājumu.
Īsi paskaidro izmaiņas, pārbaudes rezultātu un to, kā es pats varu tās pārbaudīt.
```
