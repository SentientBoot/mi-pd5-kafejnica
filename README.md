# Kafejnīca „Pupiņa”

Mācību lietotne, kurā klients pārlūkā apskata ēdienkarti, nosūta pasūtījumu un pēc pasūtījuma numura pārbauda tā statusu.

Saskarne veidota ar HTML, CSS un parastu JavaScript (`fetch`), serveris — ar Python un Flask, datu bāze — ar SQLite.

## Uzstādīšana

Nepieciešams Python 3 ar `pip`. Atver termināli projekta mapē — tajā, kur atrodas `app.py` un `requirements.txt`.

Pārbaudi, vai Python ir pieejams:

```powershell
python --version
```

Instalē projekta atkarību Flask:

```powershell
python -m pip install -r requirements.txt
```

SQLite atbalsts ir iekļauts Python modulī `sqlite3`; atsevišķs datubāzes serveris vai JavaScript bibliotēkas nav jāinstalē.

## Lietotnes palaišana

Projekta mapē izpildi:

```powershell
python app.py
```

Atstāj termināli atvērtu un pārlūkā atver [http://127.0.0.1:5000/](http://127.0.0.1:5000/).

1. Izvēlies ēdienus un daudzumu no 0 līdz 10. Kopsumma atjaunojas, mainot daudzumus.
2. Ievadi savu vārdu un nospied **Pasūtīt**.
3. Pēc apstiprinājuma ievadi saņemto pasūtījuma numuru statusa pārbaudes sadaļā un nospied **Pārbaudīt**.

Lai apturētu serveri, terminālī nospied `Ctrl+C`.

Ja `kafejnica.db` vēl nav, lietotne to izveido pie pirmās darbības, kurai vajadzīga datubāze, piemēram, ēdienkartes ielādes. Vispirms izpilda `shema.sql`, pēc tam `sakuma_dati.sql`. Sākumā ir 8 ēdieni, 5 pasūtījumi un 10 pasūtījuma rindas. Ēdienkartē redzami tikai pieejamie ēdieni.

Esošās datubāzes dati saglabājas arī pēc servera pārstartēšanas. Datubāzes ceļu nosaka `app.config["KAFEJNICA_DB"]`; noklusējums ir `kafejnica.db` projekta mapē.

## Testu palaišana

Visi 26 testi:

```powershell
python testi.py
```

Atsevišķu grupu pārbaudes:

| Komanda | Ko pārbauda | Testu skaits |
|---|---|---:|
| `python testi.py db` | Tabulas, datu ierobežojumus un sākuma datu ielādi | 7 |
| `python testi.py sql` | Trīs SQL vaicājumu rezultātus | 3 |
| `python testi.py api` | REST API darbību un kļūdu apstrādi | 13 |
| `python testi.py ui` | Sākumlapas elementu esamību un saskarnes failu pieejamību | 3 |

Testiem serveris nav atsevišķi jāpalaiž. Tie izmanto datubāzes atmiņā vai pagaidu mapēs un nemaina darba datubāzi `kafejnica.db`. Veiksmīgas pilnas pārbaudes beigās redzams `26/26 testi izdevās`.

Saskarnes testi nepārbauda visu vizuālo izskatu un pārlūka mijiedarbību. To pārbaudi pārlūkā: nosūti pasūtījumu, apskati tā statusu un sašaurini logu līdz 600 px vai mazāk — daudzuma laukiem jāatrodas zem ēdienu nosaukumiem.

## SQL vaicājumu izmēģināšana

Katru vaicājumu var izpildīt atsevišķi:

```powershell
python palaist_sql.py vaicajumi/v1.sql
python palaist_sql.py vaicajumi/v2.sql
python palaist_sql.py vaicajumi/v3.sql
```

Var izpildīt arī SQL tekstu, ievietojot to pēdiņās:

```powershell
python palaist_sql.py "SELECT nosaukums, cena_centi FROM edieni"
```

Šis palīgrīks katrā palaišanas reizē izveido jaunu datubāzi atmiņā ar sākuma datiem. Tas nemaina `kafejnica.db`. Norādot faila ceļu, iekļauj arī paplašinājumu `.sql`.

## Failu struktūra

```text
.
├── README.md              — uzstādīšanas un lietošanas norādes
├── AGENTS.md              — norādījumi MI aģentam
├── prasibas.md            — lietotnes prasības un precizējumi
├── requirements.txt       — Flask atkarība
├── app.py                 — Flask serveris, REST API un datubāzes savienojumi
├── shema.sql              — tabulas un to ierobežojumi
├── sakuma_dati.sql        — ēdienu un pasūtījumu sākuma dati
├── kafejnica.db           — darba datubāze; izveidojas automātiski
├── palaist_sql.py         — SQL vaicājumu izmēģināšana ar sākuma datiem
├── testi.py               — automātiskās pārbaudes
├── static/
│   ├── index.html         — lapas saturs un formas
│   ├── style.css          — krāsas, noformējums un izkārtojums
│   └── app.js             — darbības pārlūkā un saziņa ar API
└── vaicajumi/
    ├── v1.sql             — pieejamie ēdieni pēc kategorijas un cenas
    ├── v2.sql             — katra pasūtījuma kopsumma
    └── v3.sql             — trīs visvairāk pārdotie ēdieni
```

## REST API

Servera pamatadrese ir `http://127.0.0.1:5000`. API atbildes ir JSON formātā. Pieprasījumiem ar datiem (`POST` un `PATCH`) izmanto JSON un galveni `Content-Type: application/json`.

| Metode | Galapunkts | Darbība un atbilde | Veiksmīgi | Nederīgu datu vai neesoša pasūtījuma gadījumā |
|---|---|---|---|---|
| `GET` | `/api/edieni` | Pieejamo ēdienu saraksts: `id`, `nosaukums`, `kategorija`, `cena_centi`. Kārtots pēc kategorijas un cenas augoši. | `200` | Tukšam sarakstam arī `200` |
| `POST` | `/api/pasutijumi` | Izveido pasūtījumu; atgriež `id`, `klients`, `statuss`, `kopsumma_centi`. | `201` | `400` — nederīgi dati vai nepieejams ēdiens |
| `GET` | `/api/pasutijumi/<id>` | Atgriež pasūtījuma numuru, klientu, statusu, izveides laiku, rindas un kopsummu. | `200` | `404` — pasūtījums nav atrasts |
| `PATCH` | `/api/pasutijumi/<id>` | Maina statusu un atgriež pasūtījumu tādā pašā formātā kā tā apskatē. | `200` | `400` — nederīgs pieprasījums vai neatļauta statusa maiņa; `404` — pasūtījums nav atrasts |

`<id>` vietā liek pasūtījuma numuru, piemēram, `/api/pasutijumi/3`. Servera vai datubāzes kļūdas gadījumā API var atgriezt `500`. Ja savienojums neizdodas un servera atbilde nepienāk, HTTP statusa koda nav.

Kļūdas atbildes piemērs:

```json
{"kluda": "Pasūtījums nav atrasts"}
```

### Pasūtījuma izveide

`POST /api/pasutijumi` pieprasījuma dati:

```json
{
  "klients": "Marta",
  "rindas": [
    {"ediena_id": 2, "daudzums": 2},
    {"ediena_id": 7, "daudzums": 1}
  ]
}
```

Klienta vārds nedrīkst būt tukšs vai garāks par 40 rakstzīmēm. Jābūt vismaz vienai rindai, katram ēdienam jāeksistē un jābūt pieejamam, katram daudzumam jābūt veselam skaitlim no 1 līdz 10. Viena ēdiena atkārtotas rindas apvieno; arī apvienotais daudzums nedrīkst pārsniegt 10. Ja kaut viena rinda ir kļūdaina, nesaglabā ne pasūtījumu, ne tā rindas.

Cenas serveris nolasa no ēdienkartes un saglabā pasūtījuma rindās. Naudu glabā veselos centos; vēlāka ēdienkartes cenas maiņa nemaina iepriekšējo pasūtījumu summas. Jaunam pasūtījumam ir statuss `jauns`.

### Pasūtījuma statusa maiņa

`PATCH /api/pasutijumi/5` pieprasījuma dati, ja pasūtījums pašlaik ir `jauns`:

```json
{"statuss": "gatavo"}
```

Statusu var mainīt tikai vienu soli uz priekšu:

`jauns → gatavo → gatavs → izsniegts`

Atpakaļgaita, soļa izlaišana un tā paša statusa atkārtošana nav atļauta. Šajā mācību versijā statusa maiņai nav vajadzīga parole: API drīkst izmantot ikviens, kurš sasniedz serveri. Atsevišķa baristas lapa nav izveidota.

Saskarni serveris izsniedz adresē `/`, tās CSS failu — `/style.css`, JavaScript failu — `/app.js`.
