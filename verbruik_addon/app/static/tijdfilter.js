// Tijdfilter voor de maandgrafieken (tabs Overzicht en Totaal): jaar/maand of een eigen van-tot-bereik.
//   Jaar "Alle jaren" + maand "Alle maanden"  -> alles (standaard, zoals voorheen)
//   Jaar 2024         + maand "Alle maanden"  -> de 12 maanden van 2024
//   Jaar "Alle jaren" + maand "mei"           -> alle mei-maanden naast elkaar (jaar-op-jaar vergelijken)
//   Jaar 2024         + maand "mei"           -> enkel mei 2024
//   Van november 2025 tot november 2026       -> voortschrijdend bereik (hier 13 maanden, begin en einde inbegrepen)
// Jaar/maand en van/tot sluiten elkaar uit: wie het ene kiest, zet het andere terug.
// De keuze wordt onthouden (per browsertabblad), zodat ze behouden blijft bij wisselen van woning of tab.
const MAAND_VOLUIT = ["januari", "februari", "maart", "april", "mei", "juni",
                      "juli", "augustus", "september", "oktober", "november", "december"];
const TIJDFILTER_SLEUTEL = "verbruik_tijdfilter";

// jaren[i] en maanden[i] (1-12) horen bij maandindex i (chronologisch). bijWijziging(indexen) krijgt de gekozen indexen.
function maakTijdfilter(element, jaren, maanden, bijWijziging) {
    const uniek = [...new Set(jaren)].sort((a, b) => b - a);   // recentste jaar eerst
    const sleutel = i => jaren[i] * 100 + maanden[i];          // bv. 202511, om maanden te vergelijken
    const sleutels = jaren.map((_, i) => sleutel(i));
    let bewaard = {};
    try { bewaard = JSON.parse(sessionStorage.getItem(TIJDFILTER_SLEUTEL)) || {}; } catch (e) {}
    const staat = {
        jaar: uniek.includes(Number(bewaard.jaar)) ? String(bewaard.jaar) : "alle",
        maand: /^(1[0-2]|[1-9])$/.test(String(bewaard.maand)) ? String(bewaard.maand) : "alle",
        van: sleutels.includes(Number(bewaard.van)) ? String(bewaard.van) : "begin",
        tot: sleutels.includes(Number(bewaard.tot)) ? String(bewaard.tot) : "einde"
    };
    // Een bewaard bereik wint van een bewaarde jaar/maand-keuze (ze horen niet samen te bestaan).
    if (staat.van !== "begin" || staat.tot !== "einde") { staat.jaar = "alle"; staat.maand = "alle"; }

    element.innerHTML =
        '<div class="filter-groep"><span class="filter-label">Periode (maandgrafieken)</span>' +
        '<select class="tf-select" id="tf-jaar"></select>' +
        '<select class="tf-select" id="tf-maand"></select></div>' +
        '<div class="filter-groep"><span class="filter-label">of van</span>' +
        '<select class="tf-select" id="tf-van"></select>' +
        '<span class="filter-label">tot</span>' +
        '<select class="tf-select" id="tf-tot"></select></div>' +
        '<div class="filter-groep">' +
        '<button type="button" class="chip" id="tf-reset">Alles tonen</button>' +
        '<span class="filter-label" id="tf-info"></span></div>';
    const q = id => element.querySelector(id);
    const selJaar = q("#tf-jaar"), selMaand = q("#tf-maand"), selVan = q("#tf-van"), selTot = q("#tf-tot");
    const info = q("#tf-info");
    const optie = (waarde, tekst) => `<option value="${waarde}">${tekst}</option>`;
    const maandOpties = sleutels.map((s, i) => optie(s, MAAND_VOLUIT[maanden[i] - 1] + " " + jaren[i])).join("");
    selJaar.innerHTML = optie("alle", "Alle jaren") + uniek.map(j => optie(j, j)).join("");
    selMaand.innerHTML = optie("alle", "Alle maanden") + MAAND_VOLUIT.map((m, k) => optie(k + 1, m)).join("");
    selVan.innerHTML = optie("begin", "het begin") + maandOpties;
    selTot.innerHTML = optie("einde", "het einde") + maandOpties;
    selJaar.value = staat.jaar; selMaand.value = staat.maand;
    selVan.value = staat.van; selTot.value = staat.tot;

    function toepassen() {
        staat.jaar = selJaar.value; staat.maand = selMaand.value;
        staat.van = selVan.value; staat.tot = selTot.value;
        try { sessionStorage.setItem(TIJDFILTER_SLEUTEL, JSON.stringify(staat)); } catch (e) {}
        const van = staat.van === "begin" ? -Infinity : Number(staat.van);
        const tot = staat.tot === "einde" ? Infinity : Number(staat.tot);
        const indexen = jaren.map((_, i) => i).filter(i =>
            (staat.jaar === "alle" || jaren[i] === Number(staat.jaar)) &&
            (staat.maand === "alle" || maanden[i] === Number(staat.maand)) &&
            sleutels[i] >= van && sleutels[i] <= tot);
        const bereik = staat.van !== "begin" || staat.tot !== "einde";
        const gefilterd = bereik || staat.jaar !== "alle" || staat.maand !== "alle";
        q("#tf-reset").style.display = gefilterd ? "" : "none";
        info.textContent = !gefilterd ? "" :
            indexen.length === 0 ? (van > tot ? "\"Van\" ligt na \"tot\"" : "Geen data voor deze selectie") :
            indexen.length + (indexen.length === 1 ? " maand" : " maanden") + " getoond";
        bijWijziging(indexen);
    }
    // Jaar/maand kiezen zet het van-tot-bereik terug, en omgekeerd.
    const naarJaarMaand = () => { selVan.value = "begin"; selTot.value = "einde"; toepassen(); };
    const naarBereik = () => { selJaar.value = "alle"; selMaand.value = "alle"; toepassen(); };
    selJaar.addEventListener("change", naarJaarMaand);
    selMaand.addEventListener("change", naarJaarMaand);
    selVan.addEventListener("change", naarBereik);
    selTot.addEventListener("change", naarBereik);
    q("#tf-reset").addEventListener("click", () => {
        selJaar.value = "alle"; selMaand.value = "alle"; selVan.value = "begin"; selTot.value = "einde"; toepassen();
    });
    toepassen();
}
