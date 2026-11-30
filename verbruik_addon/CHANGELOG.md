# Changelog

## 0.8.1
- Tooltip: de inforegel "Batterijverlies (laden − ontladen)" heet nu "Verschil laden − ontladen". Het verschil is niet
  enkel verlies: een startlading bij het inpluggen en de lading op de maandgrens schuiven ook kWh tussen maanden, en
  het kan dus ook negatief zijn. Het telt, net als voorheen, niet mee in de totalen.

## 0.8.0
- Batterij (Marstek) verrekend zoals het Energiedashboard van HA het huisverbruik berekent:
  **verbruik = afname + zon + batterij ontladen − injectie − batterij laden**.
  Het zelfverbruik van de zon is daarom opgesplitst in twee staven:
  - **Zelfverbruik zon (direct)** = zon − injectie − batterij laden (zon die rechtstreeks het huis in gaat)
  - **Zelfverbruik uit batterij** = batterij ontladen (wat de batterij aan het huis teruggeeft)
  Zon die in de batterij gaat is opslag en geen verbruik; het batterijverlies (laden − ontladen) zit dus niet meer
  in "Totaal elektrisch" en "Totaal verbruik". Zonder batterijdata (andere huis of eerdere maanden) is "direct"
  gewoon zon − injectie en verandert er niets aan de oude cijfers.
- De verrekening gebeurt per huis en per maand (en wordt daarna per jaar opgeteld), dus ze volgt de batterij
  van Tienen naar Binkom. Wordt de batterij in een maand meer geladen dan er zon-overschot was (laden met
  netstroom), dan gaat dat tekort van "uit batterij" af, zodat die stroom niet dubbel meetelt (ze zit al in de afname).
- Tooltips: "Totaal elektrisch" = afname + direct + uit batterij. Nieuwe inforegel "Batterijverlies (laden − ontladen)",
  die niet in de totalen meetelt. Op Totaal een extra soortknop "Uit batterij"; de staaf verschijnt enkel als er
  batterijdata is. Opdelen per woning blijft enkel Totaal verbruik en Totaal injectie tonen.
- Nieuw in `calculations.py`: `zelfverbruik_split()` en `batterij_verlies()`.

## 0.7.3
- Tooltips: onderaan de totalen, telkens enkel als ze iets toevoegen:
  - Totaal afname = piek + dal
  - Totaal elektrisch = afname + zelfverbruik zon
  - Totaal verbruik = elektrisch + gas
  - Totaal injectie = injectie (dag + nacht, zoals in de grafiek), apart en niet verrekend, getoond als positief getal
  Op Overzicht-grafieken zonder zon of gas blijven enkel de relevante regels over (bv. Elektriciteitsverbruik: alleen
  Totaal afname). Bij "opdelen per woning" op Totaal is er geen opdeling per soort: daar enkel Totaal verbruik
  (alles boven de nullijn) en Totaal injectie.
- Op Totaal volgen de totalen de soortknoppen: zet je Zelfverbruik of Gas uit, dan verdwijnt de bijbehorende regel.

## 0.7.2
- Tooltips: bij hoveren over een staaf zie je nu alle waarden van die maand of dat jaar (piek, dal, zelfverbruik,
  gas, injectie, en op de jaargrafieken ook water en prijs), met eenheid (kWh, m³, €) en onderaan het totaal.
  - Totaal = som van de kWh-staven boven de nullijn (injectie telt niet mee).
  - Geldt voor: Elektriciteitsverbruik, Totaal energieverbruik, Jaartotalen — totaal energieverbruik en de twee
    grafieken op Totaal. "Jaartotalen" toont ook alle waarden maar zonder totaal (elektriciteit, gas en zon
    zijn daar aparte grootheden).
- Nieuw in `static/kleuren.js`: `INDEX_MODUS` en `tooltipAlles()`, zodat de tooltip op één plek staat.

## 0.7.1
- Tijdfilter: naast jaar/maand nu ook een eigen bereik "van ... tot ..." (bv. november 2025 tot november 2026
  = 13 maanden, begin en einde inbegrepen), voor een voortschrijdend jaar. Jaar/maand en van/tot sluiten elkaar uit:
  wie het ene kiest, zet het andere terug. "Alles tonen" zet alles terug.

## 0.7.0
- Tijdfilter voor de maandgrafieken op Overzicht en Totaal: kies een jaar en/of een maand.
  - Jaar kiezen: de 12 maanden van dat jaar. Maand kiezen met "Alle jaren": die maand over alle jaren heen
    (handig om bv. elke mei te vergelijken). Jaar + maand: één specifieke maand.
  - Op Overzicht geldt het voor gas, elektriciteit, verschil -1 jaar, totaal energieverbruik, zonopbrengst en water.
    Op Totaal voor de grafiek per maand. De jaartotalen-grafieken blijven altijd volledig.
  - De keuze blijft onthouden bij wisselen van woning of tab (per browsertabblad); "Alles tonen" zet ze terug.
- Nieuw bestand `static/tijdfilter.js`; de zongrafiek gebruikt nu dezelfde maandindexen als de andere grafieken.

## 0.6.2
- Tab Totaal: de nullijn van de linkeras (kWh, met injectie eronder) en van de rechter-assen (water m³, energieprijs €)
  staan nu op dezelfde hoogte, en hun gridlijnen vallen samen. Water leek "negatief" doordat de assen een andere nul hadden.
  Negatieve tellers op de rechter-assen worden niet meer getoond.

## 0.6.1
- Fix: in "Jaartotalen — totaal energieverbruik" stonden de prijslijnen (€) achter de staven.
  De staven krijgen nu dezelfde tekenvolgorde als in de andere jaargrafiek, zodat de lijnen bovenop liggen.

## 0.6.0
- Jaarlijkse energieprijs (€) voor elektriciteit en gas als lijnen op een extra as rechts, naast de kWh-staven:
  - per woning in beide jaargrafieken op de hoofdpagina ("Jaartotalen" en "Jaartotalen — totaal energieverbruik")
  - op de tab Totaal in de jaargrafiek, met twee nieuwe knoppen "Elektriciteit €" en "Gas €"
    (bij "opdelen per woning" één prijslijn per woning: elektriciteit + gas van de aangevinkte soorten samen)
- De prijs is de som van de maandelijkse "Engie afname (€)" en "Gasbedrag (€)". Een jaarwaarde die je in het
  jaaroverzicht zelf overschrijft, wordt in de grafieken niet gebruikt.

## 0.5.6
- Fix: "Overnemen uit Energie" gaf voor een afgelopen maand de waarden van die maand plus de
  lopende maand erbij (bv. september + oktober tot nu). HA geeft de maandbucket die op de einddatum
  begint ook terug. De query eindigt nu 1 seconde vóór het einde van de maand en er worden enkel
  buckets opgeteld die in de gevraagde maand beginnen.

## 0.5.5
- Standaardkoppeling Tienen uitgebreid met de zonopbrengst (`sensor.solaredge_ac_energy_kwh`).
  Standaardbronnen worden per veld één keer gezet, enkel als dat veld nog leeg is: wat je zelf
  instelt of leegmaakt blijft zoals jij het wil.

## 0.5.4
- Energie-koppeling: tabel vervangen door kaarten (één per veld), leesbaar op pc en telefoon.
  Lange sensornamen breken nu af, en de vinkjes hebben hun normale grootte.

## 0.5.3
- Standaardkoppeling voor Tienen: de P1-tariefsensoren (`p1_total_power_import_t1/_t2` →
  piek/dal verbruik, `p1_total_power_export_t1/_t2` → piek/dal export) staan vanaf nu
  vanzelf ingesteld, zolang je zelf nog geen piek/dal-veld gekoppeld hebt.

## 0.5.2
- Energie-koppeling herwerkt: één rij per veld van het maandformulier (piek/dal import,
  piek/dal export, zon, batterij, gas, water). Opgeslagen bronnen staan direct bij hun veld
  en na het opslaan zie je meteen wat er gekoppeld is. Verwijderen via uitvinken, toevoegen
  via een zoekveld over alle kWh/m³-statistieken in Home Assistant (ook buiten Energie).
- Eerste keer (nog niets opgeslagen) toont de pagina de voorstellen uit het Energiedashboard.

## 0.5.1
- Energie-koppeling: je kunt nu ook bronnen koppelen die niet in het Energiedashboard
  staan. Onderaan de tabel staan drie lege rijen met een zoekveld over alle kWh/m³-statistieken
  in Home Assistant (bv. `sensor.p1_total_power_import_t1` als piek, `_t2` als dal).

## 0.5.0
- Maandwaarden overnemen uit het Energiedashboard van Home Assistant. In het
  maandformulier staat een knop "Overnemen uit Energie": die haalt de
  maandtotalen van de gekozen woning, jaar en maand op en vult de velden in.
  Er wordt niets automatisch bewaard: jij controleert en klikt zelf op Opslaan.
- Nieuw scherm "Energie-koppeling" (rechtsboven): per woning koppel je elke
  bron uit Energie (afname, injectie, zon, batterij, gas, water) aan een veld
  van het maandformulier. Piek/dal wordt voorgesteld op basis van de naam;
  meerdere bronnen op één veld worden opgeteld. Eenheden (Wh, MWh, m³, L, ...)
  worden omgerekend naar kWh, m³ en liter.
- De add-on heeft daarvoor toegang tot de Home Assistant API nodig
  (homeassistant_api). Herinstalleer of herbouw de add-on na de update.
- Bedragen (€) uit de Engie-app komen niet uit Energie en vul je nog zelf in.

## 0.4.2
- Tab Totaal: waterverbruik toegevoegd aan de grafieken per jaar en per maand,
  op dezelfde manier als op Overzicht: een lijn in m³ op een tweede Y-as
  (rechts), bovenop de staven en niet gestapeld (water is geen energie). Met
  een eigen knop "Water". Samen: één lijn voor alle gekozen woningen; bij
  "opdelen per woning" een gestreepte lijn per woning in haar kleur. Maanden
  of jaren zonder bijgehouden water tonen een gat, geen nulpunt.

## 0.4.1
- Tab Totaal: injectie (kWh die naar het net gaat) toegevoegd als extra soort,
  met een eigen knop en kleur. Ze staat als negatieve staaf ONDER de nullijn,
  zodat de staafhoogte boven nul het echte verbruik blijft (injectie is geen
  verbruik). Bij "opdelen per woning" krijgt elke woning een verbruiksstaaf
  boven en een doorzichtigere injectiestaaf onder de nullijn. De nullijn is
  dik getekend.

## 0.4.0
- Nieuwe tab "Totaal": de energie van alle woningen samen in twee gestapelde
  grafieken (per jaar en per maand) om de evolutie over de jaren te volgen.
  Filterknoppen om woningen en soorten (piek, dal, zelfverbruik zon, gas)
  aan of uit te zetten, en om op te delen per soort of per woning (zo zie je
  Tienen afnemen en Binkom opkomen). Onvolledige jaren krijgen een *. De
  grafieken lopen van de eerste tot de laatste maand met data.
- De grafiekkleuren staan nu in één gedeeld bestand (static/kleuren.js), dat
  de hoofdpagina en de tab Totaal allebei gebruiken.

## 0.3.7
- Nieuwe grafiek "Zonopbrengst (kWh per maand)". De grafiek begint bij de
  eerste maand met een echte opbrengst en eindigt bij de laatste (Tienen
  vanaf jan-23, Binkom vanaf aug-26), zodat er geen lege voorloop is.
  Woningen zonder zondata tonen de grafiek niet.

## 0.3.6
- Grafiek "Jaartotalen": de waterlijn wordt nu als laatste getekend en ligt
  dus boven de staven (was erachter verborgen).
- Grafiek "verschil -1 jaar": 0 ligt altijd binnen de as, met een dikke
  donkere nullijn (3px) zodat je meteen ziet of het meer of minder verbruik
  is dan vorig jaar.

## 0.3.5
- Grafiek "Jaartotalen": waterverbruik per jaar toegevoegd als lijn in m³
  op een tweede Y-as (rechts, in de kleur van water), zodat het naast de
  kWh-staven leesbaar blijft. Jaren zonder bijgehouden water (0 of leeg)
  tonen een gat i.p.v. een nulpunt. De gestapelde energiegrafiek blijft
  zonder water, want dat is geen energie.

## 0.3.4
- Nieuwe grafiek "Waterverbruik (liter per maand)" onderaan de hoofdpagina,
  met een eigen kleur (lichtblauw) in het centrale kleurenpalet. De grafiek
  wordt enkel getoond voor woningen met waterdata.

## 0.3.3
- Waterverbruik toegevoegd aan de tabellen: "Water (l)" per maand in het
  maandoverzicht en "Water (m³)" als jaartotaal in het jaaroverzicht
  (som van de maanden). Water staat als eigen blok voor het gasblok en is
  dus ook voor Binkom zichtbaar.

## 0.3.2
- Een maand kan nu verwijderd worden: knop "Verwijder deze maand" op de
  bewerkpagina van een bestaande maand, met een bevestigingsvraag. Het
  verwijderen gebeurt enkel via een formulier (POST), nooit via een gewone
  link, en kan niet ongedaan gemaakt worden.

## 0.3.1
- Jaaroverzicht: kolom "Vaste kost (€/u)" naast "Var. €/kWh", zodat je per
  jaar in één oogopslag ziet welke vaste kost gebruikt wordt. Een `*` betekent
  dat het jaar geen eigen waarde heeft en die van een eerder jaar overneemt.
  Aanpassen kan via "bewerk" bij het jaar.

## 0.3.0
- Uitgespaard en Batterij € rekenen nu met de VARIABELE energieprijs i.p.v.
  de bruto gemiddelde prijs (waar de vaste kost in zat, wat de besparing
  overschatte). Variabele prijs = (jaarfactuur - vaste kost) / kWh afname.
  Uitgespaard = variabele prijs x zelfverbruik + injectie-opbrengst;
  Batterij € = variabele prijs x ontladen kWh.
- Nieuw veld "Vaste kost (€/uur)" per woning en per jaar in het
  jaarformulier (leeg = waarde van vorig jaar). Startwaarden: Tienen 0,03
  en Binkom 0,05 €/uur, de vaste bijdrage die de Engie-app aanrekent.
- Nieuwe kolom "Var. €/kWh" in het jaaroverzicht (tooltip: vaste kost,
  gebruikte en niet-meegetelde maanden).
- De lopende maand en een onvolledige vorige maand (factuur lager dan de
  vaste kost alleen: Engie loopt achter) tellen niet mee voor de prijs.
  Oudere maanden tellen altijd mee, anders ontstaat een vertekening naar
  boven.
- Eenmalige migratie (PRAGMA user_version): de oude Excel-bedragen voor
  uitgespaard en batterij € zijn verplaatst naar aparte kolommen (zichtbaar
  als tooltip in de tabel) zodat de nieuwe berekening het overneemt; niets
  gaat verloren en manuele invoer heeft weer voorrang.
- "Δ elek/gas vs -1j" in het jaaroverzicht vergelijkt nu enkel de maanden
  die in beide jaren data hebben (lopend jaar t.o.v. dezelfde maanden vorig
  jaar), i.p.v. met een vol jaar.
- Fix: maanden zonder bedrag toonden "€/kWh 0.000" i.p.v. "-"; Δ gas/elek
  toonde het volledige verbruik als de maand vorig jaar leeg was.
- Fix: "Data herstellen" past nu ook de schema-migraties toe.

## 0.2.23
- Jaaroverzicht: kolom "Zelfverbr. %" (zelfverbruik / zonopbrengst)
  toegevoegd, naast het zelfverbruik in kWh.

## 0.2.22
- Jaaroverzicht: kolom "Zonopbrengst (kWh)" (totale opbrengst van het
  jaar, som van de maanden) toegevoegd als eerste kolom van het zonblok.

## 0.2.21
- Jaaroverzicht: kolom "Zelfverbruik (kWh)" toegevoegd (zonopbrengst -
  export, uit de maandsommen), tussen Zon export en Uitgespaard.

## 0.2.20
- Maandoverzicht: kolom "Zelfverbruik" (kWh, = zonopbrengst - export)
  toegevoegd naast het bestaande percentage.

## 0.2.19
- Grafieken: zonopbrengst en zelfverbruik zon waren allebei groen terwijl
  het verschillende grootheden zijn (zelfverbruik is een deel van de
  opbrengst). Zonopbrengst is nu teal, zelfverbruik blijft groen.

## 0.2.18
- Grafieken: één centraal kleurenpalet. Gas is nu overal paars (was
  oranje in "Gasverbruik", "Jaartotalen" en "verschil -1 jaar", wat
  botste met Dal); piek = blauw, dal = oranje, zon/zelfverbruik = groen.

## 0.2.17
- Tabellen herordend per thema: net → zon → batterij → kosten/vergelijking,
  met gas als laatste blok en dunne scheidingslijnen tussen de blokken.
  Jaaroverzicht: "Δ elek vs -1j" staat nu naast de elektriciteitskolommen
  i.p.v. helemaal rechts.
- Maandoverzicht: "Δ gas vs -1j" en "Gas m³" toegevoegd (naast Gas kWh).
- Gaskolommen en -invoervelden worden nu data-gedreven getoond: zodra een
  woning in zijn historiek gasdata heeft (Tienen) blijven ze zichtbaar,
  ook als er later geen nieuwe gasmaanden meer bijkomen; woningen zonder
  gasdata (Binkom) tonen ze niet. Vervangt de hardgecodeerde Binkom-check.

## 0.2.16
- Vorige wijziging teruggedraaid: de oorspronkelijke "Jaartotalen"-grafiek
  (elektriciteit afname/gas/zon) staat terug. De piek/dal/zelf/gas-versie
  is een aparte extra grafiek geworden i.p.v. een vervanging.

## 0.2.15
- "Jaartotalen"-grafiek toont nu dezelfde opbouw als "Totaal
  energieverbruik": piek + dal (net) + zelfverbruik zon + gas
  gestapeld, per jaar i.p.v. de vorige simpelere afname/gas/zon-weergave.

## 0.2.14
- Fix: grafieken hadden geen vaste hoogte, waardoor een grafiek die de
  volle breedte kreeg (bv. "Jaartotalen" bij Binkom, oneven aantal
  grafieken) onevenredig hoog uitviel. Alle grafiekkaarten hebben nu
  een vaste hoogte (320px), ongeacht hun breedte.
- Nieuwe grafiek "Totaal energieverbruik (kWh)": piek + dal (net) +
  zelfverbruik zon + gas gestapeld per maand, voor een volledig beeld
  van het werkelijke energieverbruik over alle bronnen heen.

## 0.2.13
- Alle gas-gerelateerde kolommen en invoervelden verborgen voor Binkom
  (geen gasaansluiting): maandtabel, jaaroverzicht-tabel, en beide
  invoerformulieren (live togglend bij het wisselen van woning in de
  dropdown, niet enkel bij het laden van de pagina). De grafieken
  verborgen de gasgrafiek al eerder.

## 0.2.12
- Layout: pagina is breder (max 1600px i.p.v. 1100px) en tabellen zitten
  nu in hun eigen scrollbaar kader (kleinere letter, minder padding)
  i.p.v. dat de hele pagina moest scrollen om brede tabellen te zien —
  vooral merkbaar bij het jaaroverzicht met veel kolommen.

## 0.2.11
- "Uitgespaard met zonnepanelen" wordt nu automatisch berekend (fallback,
  overschrijfbaar) als `(jaarprijs afname × zelfverbruik) + (jaarprijs
  injectie × export)` — zelfde opbouw als de Excel-formule, maar met de
  prijzen van het juiste jaar. De Excel-waarde voor 2026 bleek zelf een
  sleepfout te bevatten (gebruikte voor 11 van de 12 maanden de prijzen
  van 2025 i.p.v. 2026); die blijft gewoon staan als manueel ingevulde
  waarde (voorrang op auto), maar nieuwe/lege jaren krijgen de correcte
  berekening.
- Bugfix: crash wanneer injectie-€ ontbrak terwijl export wel > 0 was.

## 0.2.10
- Jaaroverzicht: aparte "Gas (m³)"-kolom toegevoegd naast de bestaande
  kWh-waarde — automatisch berekend uit de som van de maandelijkse
  gas-m³-invoer.

## 0.2.9
- Verbruikscijfers (kWh/m³) in de maand- en jaaroverzichtstabellen tonen
  nu consequent 2 cijfers na de komma, i.p.v. de eerdere mix van 0/1
  decimalen.

## 0.2.8
- Jaaroverzicht-invoerformulier: dubbelklik op een auto-berekend veld
  maakt het leeg (terug naar automatische berekening bij opslaan), met
  de huidige berekende waarde als placeholder ter referentie — zelfde
  patroon als bij het maand-invoerformulier.
- Interne refactor: de jaaroverzicht-berekeningslogica zit nu in
  herbruikbare functies (`_jaartotalen_componenten`,
  `_bereken_jaaroverzicht`), gedeeld tussen de overzichtspagina en het
  invoerformulier.

## 0.2.7
- Jaaroverzicht: alle auto-berekende velden (elektriciteit kWh/€, zon
  export, batterij laden/ontladen, verschil -1 jaar elektriciteit) zijn
  terug manueel overschrijfbaar via "+ Jaar invoeren" / "bewerk" — nodig
  omdat Engie (energieapp) soms een paar dagen achterloopt op de
  realiteit. Fallback-gedrag: een manueel ingevulde waarde heeft altijd
  voorrang op de berekende som; auto-waarden krijgen een `*` ter
  onderscheid.
- Nieuwe kolom `batterij_laden_kwh` in de databank (met automatische
  schema-migratie voor bestaande installaties).

## 0.2.6
- "Opladen zon" bleek zon-export te zijn (export naar het net), geen
  batterijlading — geverifieerd tegen `totaal_export`/`engie_injectie_eur`
  (klopt tot op afrondingsniveau). Hernoemd naar "Zon export (kWh)" en
  nu ook automatisch berekend uit de maandsommen; uit het
  invoerformulier gehaald.

## 0.2.5
- Jaaroverzicht: "Batterij laden" toegevoegd naast "ontladen" (beide nu
  automatisch berekend uit de maandsommen), kolom hernoemd naar
  "Batterij laden/ontladen (kWh)" met het €-bedrag ernaast apart.
- Bugfix: jaaroverzicht crashte op jaren zonder batterijdata (ontbrekende
  dict-sleutel werd door Jinja niet als "leeg" herkend).

## 0.2.4
- Jaaroverzicht: alle elektrische waarden die betrouwbaar uit de
  maandsommen af te leiden zijn, worden nu altijd automatisch berekend
  i.p.v. de losse Excel-notitie te tonen — jaarverbruik elektriciteit
  (kWh + €), batterijgebruik (kWh), en verschil -1 jaar elektriciteit
  (kWh). Deze velden zijn uit het invoerformulier gehaald (niet meer
  nodig). "Opladen zon" blijft manueel: dat cijfer komt niet overeen
  met de `batterij_laden`-kolom in de maanddata (~1,9x verschil), dus
  is het kennelijk een apart gemeten grootheid.

## 0.2.3
- Gas (kWh) vult zich nu automatisch in op basis van gas (m³) in het
  maand-invoerformulier. Gebruikt de laatst gekende werkelijke
  omzetfactor uit je eigen data — géén vaste online constante, want
  die factor blijkt in de praktijk te schommelen (5 tot 13,6 kWh/m³
  over de jaren, Fluvius past hem periodiek aan). Overschrijfbaar zoals
  de andere auto-velden (dubbelklik = terug naar auto).

## 0.2.2
- Maandoverzicht en Grafieken samengevoegd tot één startpagina ("/").
  De aparte "Maandoverzicht"-tab is weg; "Grafieken" als los item ook
  (alles staat nu op de hoofdpagina). Oude `/grafieken`-links blijven
  werken via een redirect.

## 0.2.1
- Fix: grafiekenlayout bij Binkom (geen gas → 3 i.p.v. 4 grafieken) liet
  een lege plek in de grid. Nu count-onafhankelijk: de laatste grafiek
  krijgt automatisch de volle breedte bij een oneven aantal.

## 0.2.0
- Grafieken-pagina: maandtabel toegevoegd onderaan (zelfde als op
  Maandoverzicht), en een nieuwe "Jaartotalen"-grafiek (elektriciteit
  afname, gas, zonopbrengst per jaar — berekend uit de maanddata).
- Jaaroverzicht-pagina: maandtabel ook daar onderaan toegevoegd.

## 0.1.9
- "Verschil -1 jaar" (elektriciteit en gas) wordt nu, als er geen losse
  Excel-notitie voor was, automatisch berekend uit de al-ingevoerde
  maanddata (dit jaar t.o.v. vorig jaar). Vult zo Tienen 2021 en 2022
  aan. Berekende waarden krijgen een `*` met tooltip ter onderscheid
  van de rechtstreeks uit de Excel overgenomen cijfers.

## 0.1.8
- Jaaroverzicht-data uit de Excel gemigreerd (Tienen 2021-2026, Binkom
  2025-2026) — stond verspreid als losse cellen tussen de maandrijen,
  nu overgenomen in de jaaroverzicht-tabel. Zie
  `app/migrate_jaaroverzicht.py` voor de precieze celverwijzingen en
  onderbouwing.
  - Tienen 2021 en 2022 hebben geen "verschil -1 jaar"-cijfers: de
    enige cellen die daarvoor in aanmerking kwamen droegen een
    foutief/verouderd label ("2022-2023" in een rij die 2021 of 2022
    voorstelt) en zijn daarom bewust weggelaten i.p.v. gegokt.
  - Binkoms "verschil elektriciteit"-cijfer voor 2026 is letterlijk
    gelabeld "2024-2026" in de Excel (2-jaars-span) — ongewijzigd
    overgenomen.
- Bugfix: jaaroverzicht-pagina crashte op een jaar zonder ingevulde
  gas- of zonopladen-kost (None / aantal-maanden deling).

## 0.1.7
- Binkom staat nu als eerste tab en is de standaardweergave (was Tienen)
  — logisch gezien de aankomende verhuis.

## 0.1.6
- Nieuw: "Grafieken"-pagina, dezelfde 3 grafieken als in de originele
  Excel — gasverbruik (bar), elektriciteitsverbruik piek+dal gestapeld
  (bar), en verschil -1 jaar elektriciteit/gas (lijn). Binkom toont
  geen gasgrafiek (geen gasaansluiting). Chart.js is lokaal gebundeld
  (`static/vendor/chart.min.js`), geen CDN-afhankelijkheid.

## 0.1.5
- Nieuw: "Data herstellen"-pagina (rechtsboven in de nav) om de
  meegeleverde, al-gemigreerde databank alsnog te herstellen als de
  actieve databank leeg/onvolledig bleek (bv. door test-invoer vóór de
  0.1.4-seedfix). Maakt eerst een backup van de huidige inhoud.
- "Totaal verbruik/afname" en "totaal export" in het maand-invoerformulier
  vullen zich nu automatisch (piek+dal) terwijl je typt, blijven wel
  overschrijfbaar voor een afwijkend factuurcijfer (dubbelklik = terug
  naar auto).

## 0.1.4
- Fix: meegeleverde, al-gemigreerde databank werd genegeerd op een verse
  install — `/data/verbruik.db` (persistente map) bleef leeg terwijl de
  data wél in de image zat. `run.sh` seedt nu eenmalig vanuit de
  meegeleverde databank als `/data` nog leeg is.

## 0.1.3
- Fix: nav-links braken uit de ingress-iframe naar de kale HA-interface
  (Flask respecteerde de `X-Ingress-Path`-header van Supervisor niet).

## 0.1.2
- Fix: `s6-overlay-suexec: fatal: can only run as pid 1` — `init: false`
  toegevoegd aan config.yaml (baseimage brengt al eigen s6-init mee).

## 0.1.1
- Fix: `build.yaml` toegevoegd (BUILD_FROM per architectuur ontbrak).
- Dockerfile vereenvoudigd op de `-base-python`-baseimage.

## 0.1.0
- Eerste versie: maand- en jaaroverzicht voor Tienen en Binkom,
  bestaande Excel-historiek gemigreerd.
