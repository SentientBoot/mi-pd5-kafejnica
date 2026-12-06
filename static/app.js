"use strict";

const pasutijumaForma = document.querySelector("#pasutijuma-forma");
const pasutijumaLauki = document.querySelector("#pasutijuma-lauki");
const klientaVards = document.querySelector("#klients");
const pasutit = document.querySelector("#pasutit");
const pasutijumaPazinojums = document.querySelector("#pasutijuma-pazinojums");
const edienkarte = document.querySelector("#edienkarte");
const edienkartesSaturs = document.querySelector("#edienkartes-saturs");
const edienkartesPazinojums = document.querySelector("#edienkartes-pazinojums");
const ieladetAtkartoti = document.querySelector("#ieladet-atkartoti");
const kopsumma = document.querySelector("#kopsumma");
const izvelesSkaits = document.querySelector("#izveles-skaits");
const statusaForma = document.querySelector("#statusa-forma");
const statusaLauki = document.querySelector("#statusa-lauki");
const pasutijumaNumurs = document.querySelector("#pasutijuma-numurs");
const parbaudit = document.querySelector("#parbaudit");
const statusaPazinojums = document.querySelector("#statusa-pazinojums");
const statusaSaturs = document.querySelector("#statusa-saturs");
const kategorijuNosaukumi = { "dzēriens": "Dzērieni", "ēdiens": "Ēdieni", "deserts": "Deserti" };
const statusuNosaukumi = { jauns: "Jauns", gatavo: "Gatavo", gatavs: "Gatavs", izsniegts: "Izsniegts" };
let izvele = [];
let nosutaPasutijumu = false;
let parbaudaStatusu = false;

// Aprēķini notiek centos; tikai attēlošanai tos pārvērš eiro.
function formatetSummu(centi) {
    return `${(centi / 100).toFixed(2).replace(".", ",")} €`;
}

function paraditPazinojumu(elements, teksts, irKluda = false) {
    elements.textContent = teksts;
    elements.classList.toggle("kluda", irKluda);
    elements.hidden = !teksts;
}

async function pieprasit(adrese, iestatijumi = {}, savienojumaKluda = "Neizdevās sazināties ar serveri. Mēģiniet vēlreiz.") {
    let atbilde;
    try {
        atbilde = await fetch(adrese, iestatijumi);
    } catch {
        throw new Error(savienojumaKluda);
    }
    let dati;
    try {
        dati = await atbilde.json();
    } catch {
        const papildinajums = iestatijumi.method === "POST" ? " Pasūtījuma pieņemšana nav apstiprināta." : "";
        throw new Error(`Neizdevās nolasīt servera atbildi.${papildinajums}`);
    }
    if (!atbilde.ok) {
        const kluda = new Error(dati.kluda || "Pieprasījumu neizdevās izpildīt.");
        kluda.statuss = atbilde.status;
        throw kluda;
    }
    return dati;
}

function nolasitDaudzumu(lauks) {
    return lauks.validity.badInput ? NaN : (lauks.value === "" ? 0 : Number(lauks.value));
}

function derigsDaudzums(daudzums) {
    return Number.isInteger(daudzums) && daudzums >= 0 && daudzums <= 10;
}

function atjaunotKopsummu() {
    let summa = 0;
    let vienibas = 0;
    for (const { ediens, lauks } of izvele) {
        const daudzums = nolasitDaudzumu(lauks);
        lauks.setAttribute("aria-invalid", String(!derigsDaudzums(daudzums)));
        if (derigsDaudzums(daudzums)) {
            summa += daudzums * ediens.cena_centi;
            vienibas += daudzums;
        }
    }
    kopsumma.textContent = formatetSummu(summa);
    izvelesSkaits.textContent = vienibas ? `Vienību skaits: ${vienibas}` : "Vēl nekas nav izvēlēts.";
}

// Servera tekstus ievieto ar textContent, lai tos uztvertu kā tekstu.
function izveidotElementu(veids, klase, teksts) {
    const elements = document.createElement(veids);
    if (klase) elements.className = klase;
    if (teksts !== undefined) elements.textContent = teksts;
    return elements;
}

function paraditEdienkarti(edieni) {
    edienkartesSaturs.replaceChildren();
    izvele = [];
    const kategorijas = new Map();
    for (const ediens of edieni) {
        if (!kategorijas.has(ediens.kategorija)) {
            const sadala = izveidotElementu("section", "edienu-kategorija");
            const virsraksts = izveidotElementu("h3", "", kategorijuNosaukumi[ediens.kategorija] || ediens.kategorija);
            const saraksts = izveidotElementu("ul", "edienu-saraksts");
            sadala.append(virsraksts, saraksts);
            edienkartesSaturs.append(sadala);
            kategorijas.set(ediens.kategorija, saraksts);
        }
        const rinda = izveidotElementu("li", "ediens");
        const apraksts = izveidotElementu("div", "ediena-apraksts");
        apraksts.append(
            izveidotElementu("h4", "", ediens.nosaukums),
            izveidotElementu("p", "ediena-cena", formatetSummu(ediens.cena_centi))
        );
        const daudzumaSadala = izveidotElementu("div", "daudzuma-lauks");
        const etikete = izveidotElementu("label", "", "Daudzums");
        const lauks = document.createElement("input");
        lauks.type = "number";
        lauks.id = `daudzums-${ediens.id}`;
        lauks.name = lauks.id;
        lauks.min = "0";
        lauks.max = "10";
        lauks.step = "1";
        lauks.inputMode = "numeric";
        lauks.defaultValue = "0";
        lauks.setAttribute("aria-label", `${ediens.nosaukums}: daudzums`);
        etikete.htmlFor = lauks.id;
        lauks.addEventListener("input", atjaunotKopsummu);
        daudzumaSadala.append(etikete, lauks);
        rinda.append(apraksts, daudzumaSadala);
        kategorijas.get(ediens.kategorija).append(rinda);
        izvele.push({ ediens, lauks });
    }
    atjaunotKopsummu();
}

async function ieladetEdienkarti() {
    pasutit.disabled = true;
    ieladetAtkartoti.hidden = true;
    edienkarte.setAttribute("aria-busy", "true");
    paraditPazinojumu(edienkartesPazinojums, "Ielādē ēdienkarti…");
    try {
        const edieni = await pieprasit("/api/edieni");
        paraditEdienkarti(edieni);
        paraditPazinojumu(edienkartesPazinojums, edieni.length ? "" : "Pašlaik nav pieejamu ēdienu.");
        pasutit.disabled = edieni.length === 0;
    } catch (kluda) {
        paraditPazinojumu(edienkartesPazinojums, kluda.message, true);
        ieladetAtkartoti.hidden = false;
    } finally {
        edienkarte.setAttribute("aria-busy", "false");
    }
}

pasutijumaForma.addEventListener("submit", async (notikums) => {
    notikums.preventDefault();
    if (nosutaPasutijumu) return;
    paraditPazinojumu(pasutijumaPazinojums, "");
    const klients = klientaVards.value.trim();
    if (!klients || klientaVards.value.length > 40) {
        paraditPazinojumu(pasutijumaPazinojums, "Ievadi savu vārdu (ne vairāk kā 40 rakstzīmes).", true);
        klientaVards.focus();
        return;
    }
    const rindas = [];
    for (const { ediens, lauks } of izvele) {
        const daudzums = nolasitDaudzumu(lauks);
        if (!derigsDaudzums(daudzums)) {
            paraditPazinojumu(pasutijumaPazinojums, "Daudzumam jābūt veselam skaitlim no 0 līdz 10.", true);
            lauks.focus();
            return;
        }
        if (daudzums > 0) rindas.push({ ediena_id: ediens.id, daudzums });
    }
    if (!rindas.length) {
        paraditPazinojumu(pasutijumaPazinojums, "Izvēlies vismaz vienu ēdienu vai dzērienu.", true);
        return;
    }
    nosutaPasutijumu = true;
    pasutijumaLauki.disabled = true;
    pasutit.textContent = "Nosūta…";
    pasutijumaForma.setAttribute("aria-busy", "true");
    try {
        const dati = await pieprasit("/api/pasutijumi", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ klients, rindas })
        }, "Neizdevās sazināties ar serveri. Pasūtījuma pieņemšana nav apstiprināta.");
        paraditPazinojumu(pasutijumaPazinojums, `Pasūtījums Nr. ${dati.id} pieņemts. Kopā ${formatetSummu(dati.kopsumma_centi)}.`);
        pasutijumaForma.reset();
        atjaunotKopsummu();
    } catch (kluda) {
        // Kļūdas gadījumā izvēli saglabā un pasūtījumu automātiski neatkārto.
        paraditPazinojumu(pasutijumaPazinojums, kluda.message, true);
    } finally {
        nosutaPasutijumu = false;
        pasutijumaLauki.disabled = false;
        pasutit.textContent = "Pasūtīt";
        pasutijumaForma.setAttribute("aria-busy", "false");
    }
});

function paraditStatusu(pasutijums) {
    const galvene = izveidotElementu("div", "statusa-rezultata-galvene");
    galvene.append(
        izveidotElementu("h3", "", `Pasūtījums Nr. ${pasutijums.id}`),
        izveidotElementu("p", "statusa-zime", `Statuss: ${statusuNosaukumi[pasutijums.statuss] || pasutijums.statuss}`)
    );
    const klients = izveidotElementu("p", "piezime", `Klients: ${pasutijums.klients}`);
    const saraksts = izveidotElementu("ul", "statusa-rindas");
    for (const rinda of pasutijums.rindas) {
        const elements = izveidotElementu("li", "statusa-rinda");
        const apraksts = izveidotElementu("div", "");
        apraksts.append(
            izveidotElementu("p", "", rinda.nosaukums),
            izveidotElementu("p", "piezime", `${rinda.daudzums} × ${formatetSummu(rinda.cena_centi)}`)
        );
        elements.append(apraksts, izveidotElementu("strong", "", formatetSummu(rinda.daudzums * rinda.cena_centi)));
        saraksts.append(elements);
    }
    const summa = izveidotElementu("p", "kopsumma");
    summa.append(izveidotElementu("span", "", "Kopā:"), izveidotElementu("strong", "", formatetSummu(pasutijums.kopsumma_centi)));
    statusaSaturs.replaceChildren(galvene, klients, saraksts, summa);
}

statusaForma.addEventListener("submit", async (notikums) => {
    notikums.preventDefault();
    if (parbaudaStatusu) return;
    statusaSaturs.replaceChildren();
    paraditPazinojumu(statusaPazinojums, "");
    const numurs = Number(pasutijumaNumurs.value);
    if (!Number.isSafeInteger(numurs) || numurs < 1) {
        paraditPazinojumu(statusaPazinojums, "Ievadi derīgu pasūtījuma numuru — pozitīvu veselu skaitli.", true);
        pasutijumaNumurs.focus();
        return;
    }
    parbaudaStatusu = true;
    statusaLauki.disabled = true;
    parbaudit.textContent = "Pārbauda…";
    statusaSaturs.setAttribute("aria-busy", "true");
    try {
        const pasutijums = await pieprasit(`/api/pasutijumi/${numurs}`);
        paraditStatusu(pasutijums);
    } catch (kluda) {
        paraditPazinojumu(statusaPazinojums, kluda.statuss === 404 ? "Pasūtījums nav atrasts" : kluda.message, true);
    } finally {
        parbaudaStatusu = false;
        statusaLauki.disabled = false;
        parbaudit.textContent = "Pārbaudīt";
        statusaSaturs.setAttribute("aria-busy", "false");
    }
});

ieladetAtkartoti.addEventListener("click", ieladetEdienkarti);
ieladetEdienkarti();
