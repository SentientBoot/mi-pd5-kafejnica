PRAGMA foreign_keys = ON;

-- Ēdienkarte un pašreizējās cenas centos.
CREATE TABLE edieni (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nosaukums TEXT NOT NULL UNIQUE,
    kategorija TEXT NOT NULL CHECK (kategorija IN ('dzēriens', 'ēdiens', 'deserts')),
    cena_centi INTEGER NOT NULL CHECK (cena_centi > 0),
    pieejams INTEGER NOT NULL DEFAULT 1 CHECK (pieejams IN (0, 1))
);

-- Pasūtījuma klients, izveides laiks un statuss.
CREATE TABLE pasutijumi (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    klients TEXT NOT NULL,
    izveidots TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    statuss TEXT NOT NULL DEFAULT 'jauns'
        CHECK (statuss IN ('jauns', 'gatavo', 'gatavs', 'izsniegts'))
);

-- Pasūtītie ēdieni un to cenas pasūtīšanas brīdī.
CREATE TABLE pasutijuma_rindas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pasutijuma_id INTEGER NOT NULL REFERENCES pasutijumi(id),
    ediena_id INTEGER NOT NULL REFERENCES edieni(id),
    daudzums INTEGER NOT NULL CHECK (daudzums BETWEEN 1 AND 10),
    cena_centi INTEGER NOT NULL
);
