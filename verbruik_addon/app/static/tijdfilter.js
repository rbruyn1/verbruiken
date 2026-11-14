// Tijdfilter voor de maandgrafieken (tabs Overzicht en Totaal): kies een jaar en/of een maand.
//   Jaar "Alle jaren" + maand "Alle maanden"  -> alles (standaard, zoals voorheen)
//   Jaar 2024         + maand "Alle maanden"  -> de 12 maanden van 2024
//   Jaar "Alle jaren" + maand "mei"           -> alle mei-maanden naast elkaar (jaar-op-jaar vergelijken)
//   Jaar 2024         + maand "mei"           -> enkel mei 2024
// De keuze wordt onthouden (per browsertabblad), zodat ze behouden blijft bij wisselen van woning of tab.
const MAAND_VOLUIT = ["januari", "februari", "maart", "april", "mei", "juni",
                      "juli", "augustus", "september", "oktober", "november", "december"];
const TIJDFILTER_SLEUTEL = "verbruik_tijdfilter";

// jaren[i] en maanden[i] (1-12) horen bij maandindex i. bijWijziging(indexen) krijgt de gekozen indexen.
function maakTijdfilter(element, jaren, maanden, bijWijziging) {
    const uniek = [...new Set(jaren)].sort((a, b) => b - a);   // recentste jaar eerst
    let bewaard = {};
    try { bewaard = JSON.parse(sessionStorage.getItem(TIJDFILTER_SLEUTEL)) || {}; } catch (e) {}
    const staat = {
        jaar: uniek.includes(Number(bewaard.jaar)) ? String(bewaard.jaar) : "alle",
        maand: /^(1[0-2]|[1-9])$/.test(String(bewaard.maand)) ? String(bewaard.maand) : "alle"
    };

    element.innerHTML =
        '<div class="filter-groep"><span class="filter-label">Periode (maandgrafieken)</span>' +
        '<select class="tf-select" id="tf-jaar"></select>' +
        '<select class="tf-select" id="tf-maand"></select>' +
        '<button type="button" class="chip" id="tf-reset">Alles tonen</button>' +
        '<span class="filter-label" id="tf-info"></span></div>';
    const selJaar = element.querySelector("#tf-jaar");
    const selMaand = element.querySelector("#tf-maand");
    const info = element.querySelector("#tf-info");
    const optie = (waarde, tekst) => `<option value="${waarde}">${tekst}</option>`;
    selJaar.innerHTML = optie("alle", "Alle jaren") + uniek.map(j => optie(j, j)).join("");
    selMaand.innerHTML = optie("alle", "Alle maanden") + MAAND_VOLUIT.map((m, k) => optie(k + 1, m)).join("");
    selJaar.value = staat.jaar;
    selMaand.value = staat.maand;

    function toepassen() {
        staat.jaar = selJaar.value;
        staat.maand = selMaand.value;
        try { sessionStorage.setItem(TIJDFILTER_SLEUTEL, JSON.stringify(staat)); } catch (e) {}
        const indexen = jaren.map((_, i) => i).filter(i =>
            (staat.jaar === "alle" || jaren[i] === Number(staat.jaar)) &&
            (staat.maand === "alle" || maanden[i] === Number(staat.maand)));
        const gefilterd = staat.jaar !== "alle" || staat.maand !== "alle";
        element.querySelector("#tf-reset").style.display = gefilterd ? "" : "none";
        info.textContent = !gefilterd ? "" :
            indexen.length === 0 ? "Geen data voor deze selectie" :
            indexen.length + (indexen.length === 1 ? " maand" : " maanden") + " getoond";
        bijWijziging(indexen);
    }
    selJaar.addEventListener("change", toepassen);
    selMaand.addEventListener("change", toepassen);
    element.querySelector("#tf-reset").addEventListener("click", () => {
        selJaar.value = "alle"; selMaand.value = "alle"; toepassen();
    });
    toepassen();
}
