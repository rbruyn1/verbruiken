"""Afgeleide waarden.

LET OP: 'totaal_verbruik_afname' en 'totaal_export' zijn RUWE invoervelden,
géén som van piek+dal. In de originele Excel bleek dat inconsistent:
voor sommige maanden was het een formule (piek+dal), voor andere een los
ingevoerd cijfer (vermoedelijk het werkelijke Engie-factuurbedrag i.p.v.
de eigen piek/dal-metersplitsing — die kunnen licht verschillen). Zelf
herberekenen als piek+dal gaf aantoonbaar foute waarden bij verificatie
tegen de originele data, dus deze twee blijven invoer, niet afgeleid.
"""


def zelfverbruik(rec):
    return (rec.get("zonopbrengst_totaal") or 0) - (rec.get("totaal_export") or 0)


def zelfverbruik_split(rec):
    """Zelfverbruik zon opgesplitst zoals het Energiedashboard van HA het huisverbruik berekent:

        verbruik = afname + zon - injectie - batterij laden + batterij ontladen

    Retourneert (direct, via_batterij) in kWh; samen zijn ze zon - injectie - laden + ontladen.
      direct       = zon - injectie - laden   (zon die rechtstreeks het huis in ging)
      via_batterij = ontladen                 (wat de batterij aan het huis teruggaf)
    Het batterijverlies (laden - ontladen) zit er dus niet in: het is geen verbruik.
    Zonder batterijdata is direct gewoon zon - injectie en via_batterij None.
    Werd de batterij méér geladen dan de zonne-overschot (bv. laden met netstroom), dan zou
    'direct' negatief worden: dat tekort is netstroom die al in de afname zit, dus het gaat
    van 'via_batterij' af (niet dubbel tellen). Beide blijven >= 0 zodat de staven kloppen.
    Retourneert (None, None) als de maand geen zonopbrengst heeft.
    """
    zon = rec.get("zonopbrengst_totaal")
    if zon is None:
        return None, None
    basis = zon - (rec.get("totaal_export") or 0)
    laden, ontladen = rec.get("batterij_laden"), rec.get("batterij_ontladen")
    if laden is None and ontladen is None:
        return basis, None
    direct = basis - (laden or 0)
    via = ontladen or 0
    if direct < 0:
        via = max(0.0, via + direct)
        direct = 0.0
    return direct, via


def batterij_verlies(rec):
    """Laden min ontladen (kWh); None zonder batterijdata. Enkel informatief."""
    laden, ontladen = rec.get("batterij_laden"), rec.get("batterij_ontladen")
    if laden is None and ontladen is None:
        return None
    return (laden or 0) - (ontladen or 0)


def zelfverbruik_pct(rec):
    zon = rec.get("zonopbrengst_totaal") or 0
    if zon == 0:
        return None
    return zelfverbruik(rec) / zon * 100


def prijs_per_kwh_gas(rec):
    gas_kwh = rec.get("gas_kwh") or 0
    if gas_kwh == 0:
        return None
    return (rec.get("prijs_gas_eur") or 0) / gas_kwh


def gem_prijs_kwh_afname(rec):
    verbruik = rec.get("totaal_verbruik_afname") or 0
    if verbruik == 0 or rec.get("engie_afname_eur") is None:
        return None
    return rec["engie_afname_eur"] / verbruik


def gem_prijs_kwh_injectie(rec):
    export = rec.get("totaal_export") or 0
    if export == 0 or rec.get("engie_injectie_eur") is None:
        return None
    return rec["engie_injectie_eur"] / export * -1


def verschil_vorig_jaar(huidig_rec, vorig_jaar_rec, veld):
    """veld: 'totaal_verbruik_afname' | 'zonopbrengst_totaal' | 'gas_kwh'"""
    if vorig_jaar_rec is None:
        return None
    huidig = huidig_rec.get(veld)
    vorig = vorig_jaar_rec.get(veld)
    # Een ontbrekende of lege (0) maand is geen verbruik van 0, maar "geen
    # data": dan geen verschil tonen i.p.v. het volledige verbruik.
    if not huidig or not vorig:
        return None
    return huidig - vorig


def verrijk(rec, vorig_jaar_rec=None):
    """Neemt een ruwe maandverbruik-record (dict) en geeft er alle
    betrouwbaar afgeleide velden bij, zonder de ruwe velden te wijzigen."""
    out = dict(rec)
    out["zelfverbruik"] = zelfverbruik(rec)
    out["zelfverbruik_pct"] = zelfverbruik_pct(rec)
    out["prijs_per_kwh_gas"] = prijs_per_kwh_gas(rec)
    out["gem_prijs_kwh_afname"] = gem_prijs_kwh_afname(rec)
    out["gem_prijs_kwh_injectie"] = gem_prijs_kwh_injectie(rec)
    out["verschil_vorig_jaar_elektriciteit"] = verschil_vorig_jaar(
        rec, vorig_jaar_rec, "totaal_verbruik_afname"
    )
    out["verschil_vorig_jaar_zon"] = verschil_vorig_jaar(
        rec, vorig_jaar_rec, "zonopbrengst_totaal"
    )
    out["verschil_vorig_jaar_gas"] = verschil_vorig_jaar(
        rec, vorig_jaar_rec, "gas_kwh"
    )
    return out


def jaaroverzicht_gem_per_maand(jaartotaal, aantal_maanden_met_data):
    if not aantal_maanden_met_data or jaartotaal is None:
        return None
    return jaartotaal / aantal_maanden_met_data
