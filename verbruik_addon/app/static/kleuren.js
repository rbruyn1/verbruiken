// Eén kleurenpalet voor alle grafieken (hoofdpagina en Totaal), zodat dezelfde
// grootheid overal dezelfde kleur heeft. Een kleur aanpassen kan hier, op één plek.
const KLEUR = {
    piek: "#3576c9",
    dal:  "#f5a623",
    zelf: "#2e9e52",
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
// (piek, dal, zelfverbruik, gas, injectie, eventueel water en prijs) met eenheid, en onderaan het totaal.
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
            // Totaal verbruik = som van de staven boven de nullijn (injectie, onder de nullijn, telt niet mee).
            footer: items => {
                if (!metTotaal) return "";
                const staven = items.filter(i => isKwhStaaf(i) && i.parsed.y > 0);
                if (staven.length < 2) return "";
                const totaal = staven.reduce((som, i) => som + i.parsed.y, 0);
                return "Totaal: " + TOOLTIP_GETAL.format(totaal) + " kWh";
            }
        }
    };
}
