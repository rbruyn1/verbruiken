// Eén kleurenpalet voor alle grafieken (hoofdpagina en Totaal), zodat dezelfde
// grootheid overal dezelfde kleur heeft. Een kleur aanpassen kan hier, op één plek.
const KLEUR = {
    piek: "#3576c9",
    dal:  "#f5a623",
    zelf: "#2e9e52",   // zelfverbruik zon, direct het huis in
    bat:  "#8fd19e",   // zelfverbruik via de batterij (ontladen)
    zon:  "#17a2b8",
    gas:  "#8e44ad",
    elek: "#3576c9",
    water: "#4fb3e8",
    eur_elek: "#d63031",   // prijslijn elektriciteit (€, rechteras)
    eur_gas:  "#5b2c6f",   // prijslijn gas (€, rechteras)
    inj:  "#6cc7d9",   // injectie (naar het net gestuurde zonne-energie)
    // Kleuren per woning (enkel gebruikt bij "opdelen per woning" op de tab Totaal)
    woning: { Tienen: "#34495e", Binkom: "#e84393" }
};

// Tooltip voor de gestapelde kWh-grafieken: bij hoveren over een staaf zie je álle waarden van die maand/dat jaar
// (piek, dal, zelfverbruik, gas, injectie, eventueel water en prijs) met eenheid, en onderaan de totalen
// (afname, elektrisch, verbruik en injectie apart).
// Gebruik per grafiek: options.interaction = INDEX_MODUS; options.plugins.tooltip = tooltipAlles(true)
const INDEX_MODUS = { mode: "index", intersect: false };
const TOOLTIP_GETAL = new Intl.NumberFormat("nl-BE", { maximumFractionDigits: 2 });
const TOOLTIP_EURO = new Intl.NumberFormat("nl-BE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// metTotaal: false laat de totaalregel weg (bv. als de staven verschillende grootheden zijn).
function tooltipAlles(metTotaal) {
    // Gestapelde kWh-staven: geen lijn en geen aparte as (water = y2, prijs = y3 zijn lijnen op een rechteras).
    const isKwhStaaf = item => item.dataset.type !== "line" && !item.dataset.yAxisID;
    return {
        // Maanden zonder waarde (null) niet tonen
        filter: item => item.parsed.y !== null && item.parsed.y !== undefined,
        // Eerst de staven (kWh), daarna de lijnen (water, prijs), telkens in de volgorde van de legende
        itemSort: (a, b) => ((a.dataset.type === "line") - (b.dataset.type === "line")) || (a.datasetIndex - b.datasetIndex),
        footerMarginTop: 6,
        footerFont: { weight: "bold" },
        callbacks: {
            label: item => {
                const as = item.dataset.yAxisID;
                const tekst = as === "y3" ? "€ " + TOOLTIP_EURO.format(item.parsed.y)
                            : as === "y2" ? TOOLTIP_GETAL.format(item.parsed.y) + " m³"
                            : TOOLTIP_GETAL.format(item.parsed.y) + " kWh";
                return " " + item.dataset.label + ": " + tekst;
            },
            // Totalen onderaan (enkel regels die iets toevoegen):
            //   Totaal afname    = piek + dal
            //   Totaal elektrisch = afname + zelfverbruik zon (direct) + zelfverbruik uit batterij
            //   Totaal verbruik  = elektrisch + gas
            // Dit is dezelfde berekening als het Energiedashboard van HA: afname + zon + batterij ontladen
            // - injectie - batterij laden. Het batterijverlies is dus geen verbruik; het staat als info onderaan.
            //   Totaal injectie  = injectie (apart, staat onder de nullijn; getoond als positief getal)
            // Datasets zonder `soort` (opdelen per woning op Totaal) hebben die opdeling niet: dan enkel
            // Totaal verbruik (alles boven de nullijn) en Totaal injectie.
            footer: items => {
                if (!metTotaal) return "";
                const staven = items.filter(isKwhStaaf);
                const verbruik = staven.filter(i => i.parsed.y > 0);
                const injectie = staven.filter(i => i.parsed.y < 0);
                const som = lijst => lijst.reduce((t, i) => t + Math.abs(i.parsed.y), 0);
                const regel = (naam, waarde) => naam + ": " + TOOLTIP_GETAL.format(waarde) + " kWh";
                const regels = [];
                if (verbruik.length && verbruik.every(i => i.dataset.soort)) {
                    const van = (...soorten) => verbruik.filter(i => soorten.includes(i.dataset.soort));
                    const heeft = (...soorten) => van(...soorten).length > 0;
                    const afname = som(van("piek", "dal"));
                    const elektrisch = afname + som(van("zelf", "bat"));
                    if (heeft("piek", "dal")) regels.push(regel("Totaal afname", afname));
                    if (heeft("piek", "dal") && heeft("zelf", "bat")) regels.push(regel("Totaal elektrisch", elektrisch));
                    if (heeft("gas") && heeft("piek", "dal", "zelf", "bat")) regels.push(regel("Totaal verbruik", elektrisch + som(van("gas"))));
                } else if (verbruik.length >= 2 || (verbruik.length === 1 && injectie.length)) {
                    regels.push(regel("Totaal verbruik", som(verbruik)));
                }
                if (injectie.length) regels.push(regel("Totaal injectie", som(injectie)));
                // Info (telt niet mee): laden - ontladen, als de batterijstaaf getoond wordt en er data is. Bewust neutraal benoemd:
                // het is niet enkel verlies (ook startlading en lading op de maandgrens schuiven kWh tussen maanden).
                const bat = staven.find(i => i.dataset.soort === "bat");
                const verlies = bat && bat.dataset.verlies ? bat.dataset.verlies[bat.dataIndex] : null;
                if (verlies !== null && verlies !== undefined) regels.push(regel("Verschil laden − ontladen", verlies));
                return regels;
            }
        }
    };
}
