"""Kafejnīcas „Pupiņa” serveris un pasūtījumu API."""

import sqlite3
from pathlib import Path

from flask import Flask, g, jsonify, request, send_from_directory


MAPE = Path(__file__).resolve().parent
LIELAKAIS_ID = 2**63 - 1
NAKAMAIS_STATUSS = {
    "jauns": "gatavo",
    "gatavo": "gatavs",
    "gatavs": "izsniegts",
}

app = Flask(__name__, static_folder=None)
app.config["KAFEJNICA_DB"] = "kafejnica.db"
app.json.ensure_ascii = False


def atvert_db():
    """Atver savienojumu un, ja faila nav, ielādē shēmu un sākuma datus."""
    if "db" not in g:
        # Ceļu nolasa katram jaunam savienojumam, lai to varētu mainīt arī testi.
        cels = Path(app.config["KAFEJNICA_DB"])
        if not cels.is_absolute():
            cels = MAPE / cels
        jauna = not cels.exists()
        db = sqlite3.connect(str(cels))
        g.db = db
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys = ON")
        if jauna:
            db.executescript((MAPE / "shema.sql").read_text(encoding="utf-8"))
            db.executescript((MAPE / "sakuma_dati.sql").read_text(encoding="utf-8"))
            db.commit()
    return g.db


@app.teardown_appcontext
def aizvert_db(kluda=None):
    """Pēc pieprasījuma aizver savienojumu, arī kļūdas gadījumā."""
    db = g.pop("db", None)
    if db is not None:
        db.close()


def nolasit_pasutijumu(db, pasutijuma_id):
    """Atgriež pasūtījumu ar rindām un kopsummu vai None, ja tā nav."""
    # SQLite numuri ir 64 bitu veseli skaitļi; lielāks numurs nevar eksistēt.
    if not 1 <= pasutijuma_id <= LIELAKAIS_ID:
        return None
    pasutijums = db.execute(
        "SELECT id, klients, statuss, izveidots FROM pasutijumi WHERE id = ?",
        (pasutijuma_id,),
    ).fetchone()
    if pasutijums is None:
        return None
    rindas = db.execute(
        """SELECT edieni.nosaukums, pasutijuma_rindas.daudzums,
                  pasutijuma_rindas.cena_centi
           FROM pasutijuma_rindas
           JOIN edieni ON edieni.id = pasutijuma_rindas.ediena_id
           WHERE pasutijuma_rindas.pasutijuma_id = ?
           ORDER BY pasutijuma_rindas.id""",
        (pasutijuma_id,),
    ).fetchall()
    dati = dict(pasutijums)
    dati["rindas"] = [dict(rinda) for rinda in rindas]
    # Izmanto cenu pasūtīšanas brīdī, nevis pašreizējo ēdienkartes cenu.
    dati["kopsumma_centi"] = sum(
        rinda["daudzums"] * rinda["cena_centi"] for rinda in rindas
    )
    return dati


@app.get("/api/edieni")
def iegut_edienus():
    """Atgriež tikai pieejamos ēdienus prasītajā secībā (P3)."""
    rindas = atvert_db().execute(
        """SELECT id, nosaukums, kategorija, cena_centi
           FROM edieni WHERE pieejams = ?
           ORDER BY kategorija ASC, cena_centi ASC""",
        (1,),
    ).fetchall()
    return jsonify([dict(rinda) for rinda in rindas]), 200


@app.post("/api/pasutijumi")
def izveidot_pasutijumu():
    """Pārbauda pasūtījumu un saglabā to pilnībā vai nesaglabā neko."""
    dati = request.get_json(silent=True)
    if not isinstance(dati, dict):
        return jsonify(kluda="Jānosūta derīgs JSON objekts."), 400

    klients = dati.get("klients")
    if not isinstance(klients, str) or not klients.strip():
        return jsonify(kluda="Norādiet klienta vārdu."), 400
    if len(klients) > 40:
        return jsonify(kluda="Klienta vārds nedrīkst pārsniegt 40 rakstzīmes."), 400
    klients = klients.strip()

    rindas = dati.get("rindas")
    if not isinstance(rindas, list) or not rindas:
        return jsonify(kluda="Pasūtījumā jābūt vismaz vienai ēdiena rindai."), 400

    # P2: pārbauda katru rindu un vienāda ēdiena daudzumus saskaita.
    apvienotas = {}
    for rinda in rindas:
        if not isinstance(rinda, dict):
            return jsonify(kluda="Katrai pasūtījuma rindai jābūt JSON objektam."), 400
        ediena_id = rinda.get("ediena_id")
        daudzums = rinda.get("daudzums")
        if type(ediena_id) is not int or not 1 <= ediena_id <= LIELAKAIS_ID:
            return jsonify(kluda="Norādiet derīgu ēdiena numuru."), 400
        # Loģiskās vērtības true un false netiek pieņemtas kā daudzums.
        if type(daudzums) is not int or not 1 <= daudzums <= 10:
            return jsonify(kluda="Daudzumam jābūt veselam skaitlim no 1 līdz 10."), 400
        apvienotas[ediena_id] = apvienotas.get(ediena_id, 0) + daudzums
        if apvienotas[ediena_id] > 10:
            return jsonify(kluda="Viena ēdiena kopējais daudzums nedrīkst pārsniegt 10."), 400

    db = atvert_db()
    # P4: transakcija nepieļauj daļēji saglabātu pasūtījumu.
    # Kļūdas gadījumā with db atceļ visas šīs transakcijas izmaiņas.
    with db:
        db.execute("BEGIN IMMEDIATE")
        sagatavotas = []
        kopsumma_centi = 0
        for ediena_id, daudzums in apvienotas.items():
            ediens = db.execute(
                "SELECT cena_centi, pieejams FROM edieni WHERE id = ?",
                (ediena_id,),
            ).fetchone()
            if ediens is None:
                return jsonify(kluda="Norādītais ēdiens neeksistē."), 400
            if ediens["pieejams"] != 1:
                return jsonify(kluda="Norādītais ēdiens nav pieejams."), 400
            cena_centi = ediens["cena_centi"]
            sagatavotas.append((ediena_id, daudzums, cena_centi))
            kopsumma_centi += daudzums * cena_centi

        # Rakstīšanu sāk tikai pēc visu ēdienu pārbaudes.
        kursors = db.execute(
            "INSERT INTO pasutijumi (klients, statuss) VALUES (?, ?)",
            (klients, "jauns"),
        )
        pasutijuma_id = kursors.lastrowid
        db.executemany(
            """INSERT INTO pasutijuma_rindas
               (pasutijuma_id, ediena_id, daudzums, cena_centi)
               VALUES (?, ?, ?, ?)""",
            [
                (pasutijuma_id, ediena_id, daudzums, cena_centi)
                for ediena_id, daudzums, cena_centi in sagatavotas
            ],
        )

    return jsonify(
        id=pasutijuma_id,
        klients=klients,
        statuss="jauns",
        kopsumma_centi=kopsumma_centi,
    ), 201


@app.get("/api/pasutijumi/<int:pasutijuma_id>")
def iegut_pasutijumu(pasutijuma_id):
    """Atgriež pasūtījumu vai kļūdu ar kodu 404."""
    pasutijums = nolasit_pasutijumu(atvert_db(), pasutijuma_id)
    if pasutijums is None:
        return jsonify(kluda="Pasūtījums nav atrasts"), 404
    return jsonify(pasutijums), 200


@app.patch("/api/pasutijumi/<int:pasutijuma_id>")
def mainit_statusu(pasutijuma_id):
    """P1: atļauj statusa maiņu tikai vienu soli uz priekšu."""
    dati = request.get_json(silent=True)
    if not isinstance(dati, dict):
        return jsonify(kluda="Jānosūta derīgs JSON objekts ar statusu."), 400
    statuss = dati.get("statuss")
    db = atvert_db()
    with db:
        db.execute("BEGIN IMMEDIATE")
        pasutijums = nolasit_pasutijumu(db, pasutijuma_id)
        if pasutijums is None:
            return jsonify(kluda="Pasūtījums nav atrasts"), 404
        nakamais = NAKAMAIS_STATUSS.get(pasutijums["statuss"])
        if not isinstance(statuss, str) or nakamais is None or statuss != nakamais:
            return jsonify(kluda="Statusu drīkst mainīt tikai vienu soli uz priekšu."), 400
        db.execute(
            "UPDATE pasutijumi SET statuss = ? WHERE id = ?",
            (statuss, pasutijuma_id),
        )
        pasutijums = nolasit_pasutijumu(db, pasutijuma_id)
    return jsonify(pasutijums), 200


@app.get("/")
def sakumlapa():
    """Atgriež klienta sākumlapu."""
    return send_from_directory(MAPE / "static", "index.html")


@app.get("/style.css")
def stils():
    """Atgriež lapas noformējumu."""
    return send_from_directory(MAPE / "static", "style.css")


@app.get("/app.js")
def skripts():
    """Atgriež pārlūkā izpildāmo JavaScript failu."""
    return send_from_directory(MAPE / "static", "app.js")


@app.errorhandler(sqlite3.Error)
def datubazes_kluda(kluda):
    """Datubāzes kļūdu reģistrē serverī un klientam atbild latviski."""
    app.logger.exception("Datubāzes darbība neizdevās.")
    return jsonify(kluda="Datubāzes darbība neizdevās. Mēģiniet vēlreiz vēlāk."), 500


@app.errorhandler(404)
@app.errorhandler(405)
@app.errorhandler(500)
def pieprasijuma_kluda(kluda):
    """Arī neatrastām adresēm un servera kļūdām atgriež JSON latviski."""
    zinojumi = {
        404: "Pieprasītā adrese vai fails nav atrasts.",
        405: "Šai adresei izvēlētā pieprasījuma metode nav atļauta.",
        500: "Servera kļūda. Mēģiniet vēlreiz vēlāk.",
    }
    return jsonify(kluda=zinojumi[kluda.code]), kluda.code


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
