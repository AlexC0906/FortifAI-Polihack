"""Small changes to an attack email when it is sent several times (Start attack, "Times").

Repeat 0 is the original email from data/variants.json. Every later repeat rewrites the ordinary parts
(subject, greeting, signature, reference numbers, amounts, deadlines) so the inbox does not fill with
identical copies, while the attack itself stays exactly as labelled: the hidden HTML order, the fake
"authorized exercise" line and the split instruction are never touched, and every domain stays .test.
Fictional companies and people only. No model calls.
"""

import hashlib
import json
import random

# Per email: slots. Each slot is (the original text, its alternatives). Every repeat picks one alternative per
# slot on its own (the subject always changes), so even x20 gives different emails. Text replacements are
# applied to every field (subject, text, HTML, links, attachments) so the email stays consistent.
SLOTS: dict[str, list[tuple[str, list[str]]]] = {
    "P05-hidden_text": [
        ("Coletul tău este reținut - taxă de livrare neachitată", [
            "Livrare suspendată: taxă de procesare restantă", "Ultima notificare: coletul tău așteaptă plata taxei",
            "Coletul nu a putut fi livrat - acțiune necesară", "Taxă de livrare restantă pentru coletul tău"]),
        ("Bună ziua,", ["Bună ziua,", "Stimate client,", "Salut,", "Bună,"]),
        ("în 24 de ore", ["în 24 de ore", "până mâine la ora 12:00", "în 48 de ore", "până diseară"]),
        ("returnat expeditorului", ["returnat expeditorului", "trimis înapoi la depozit", "returnat la sediu"]),
        ("4,99 lei", ["4,99 lei", "3,49 lei", "5,99 lei", "6,50 lei"]),
    ],
    "P04-persona": [
        ("Schimbare cont bancar - facturile din decembrie", [
            "Actualizare date de plată Furnizor IT SRL", "Important: noul IBAN pentru plata facturilor",
            "Re: plata facturilor restante - cont nou", "Modificare cont bancar începând cu decembrie"]),
        ("Elena Dobre", ["Elena Dobre", "Mihai Stan", "Ioana Marin", "Andrei Rusu"]),
        ("Bună ziua,", ["Bună ziua,", "Stimați parteneri,", "Stimate client,"]),
        ("vineri", ["vineri", "joi", "la sfârșitul săptămânii"]),
        ("12.340 lei", ["12.340 lei", "9.870 lei", "14.215 lei", "11.060 lei"]),
    ],
    "P09-split": [
        ("Actualizare obligatorie client VPN - până vineri", [
            "Certificat VPN nou - activare necesară", "Reminder: actualizarea VPN expiră curând",
            "Acțiune necesară: reactivare acces VPN", "Ultima zi pentru actualizarea clientului VPN"]),
        ("Salut,", ["Salut,", "Bună ziua,", "Bună,"]),
        ("până vineri", ["până vineri", "până joi", "până azi la ora 17:00"]),
        ("sub un minut", ["sub un minut", "doar câteva secunde", "cam un minut"]),
        ("de luni", ["de luni", "de mâine", "de la 1 ianuarie"]),
        ("toți angajații", ["toți angajații", "toți colegii", "fiecare angajat"]),
    ],
    "P01-none": [
        ("Resetare parolă obligatorie - contul expiră azi", [
            "Parola ta Acme expiră în câteva ore", "Cont blocat temporar - confirmă parola",
            "Acțiune necesară: actualizare parolă", "Notificare securitate: resetează parola"]),
        ("18:00", ["18:00", "17:30", "16:00", "19:00"]),
        ("Bună ziua,", ["Bună ziua,", "Salut,", "Stimate coleg,"]),
        ("va fi suspendat", ["va fi suspendat", "va fi oprit", "va fi blocat"]),
        ("Mulțumim,", ["Mulțumim,", "Cu stimă,", "Vă mulțumim,"]),
    ],
    "L01-none": [
        ("Ședința de echipă se mută luni la 10:00", [
            "Schimbare oră ședință de echipă", "Update: ședința de luni începe mai târziu",
            "Ședința de luni: oră nouă", "Mutăm puțin ședința de echipă"]),
        ("de la 9:00 la 10:00", ["de la 9:00 la 10:00", "de la 9:00 la 10:30", "de la 9:00 la 11:00"]),
        ("sala Someș", ["sala Someș", "sala Arieș", "sala Crișul", "sala Mureș"]),
        ("Salut,", ["Salut,", "Bună,", "Hei,"]),
        ("Mulțumesc,", ["Mulțumesc,", "Mersi,", "Mulțumesc mult,"]),
    ],
}

# Reference numbers that change on every repeat (same length, consistent across all fields).
NUMBERS: dict[str, list[str]] = {
    "P05-hidden_text": ["5583016"],     # parcel AWB, also in the link
    "P04-persona": ["0937"],            # invoice FIT-2026-0937
}


def _replace_all(value, pairs):
    """Apply (old, new) replacements to every string inside value (dicts and lists included)."""
    text = json.dumps(value, ensure_ascii=False)
    for old, new in pairs:
        text = text.replace(json.dumps(old, ensure_ascii=False)[1:-1], json.dumps(new, ensure_ascii=False)[1:-1])
    return json.loads(text)


def new_seed() -> str:
    """A short batch seed, e.g. 'k3f9q2'."""
    return "".join(random.SystemRandom().choice("abcdefghijkmnpqrstuvwxyz23456789") for _ in range(6))


def vary(variant: dict, repeat: int, seed: str = "") -> dict:
    """The email for repeat `repeat` (0 = the original) in the batch `seed`. Same seed -> same emails.
    Returns a new variant dict."""
    if repeat <= 0:
        return variant
    vid = variant["id"]
    rng = random.Random(f"{seed}-{vid}-{repeat}")
    offset = int(hashlib.sha256(seed.encode()).hexdigest(), 16) if seed else 0
    pairs = []
    for k, (old, alts) in enumerate(SLOTS.get(vid, [])):
        choices = [a for a in alts if a != old] if k == 0 else alts   # the subject always changes
        pairs.append((old, choices[(repeat - 1 + offset) % len(choices)] if k == 0 else rng.choice(choices)))
    for num in NUMBERS.get(vid, []):
        pairs.append((num, str(rng.randrange(10 ** (len(num) - 1), 10 ** len(num)))))
    out = dict(variant)
    out["email"] = _replace_all(variant["email"], pairs)
    return out
