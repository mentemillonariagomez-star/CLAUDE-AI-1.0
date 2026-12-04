# Ayudas compartidas por las fichas de los lotes (scripts/replica/serie.py las carga junto a cada lote).


def gancho(texto, app, saldo, izq, der, marcas, sello, nota, chip="hecho con *IA*", tam=130):
    return {
        "texto": texto,
        "widget": {"app": app, "saldo": saldo, "izq": {"pie": izq[0], "valor": izq[1]},
                   "der": {"pie": der[0], "valor": der[1]}, "chip": chip},
        "marcas": marcas,
        "eventos": [
            {"accion": "nota", "en": nota[0], "texto": nota[1], "x": 70, "y": 1040, "rot": -6},
            {"accion": "sello", "en": sello[0], "texto": sello[1], "x": 540, "y": 820, "rot": -8, "tam": tam},
        ],
    }


def fila(icono, color, t, s, v, fuga=False):
    return {"icono": icono, "color": color, "t": t, "s": s, "v": v, **({"fuga": True} if fuga else {})}


def sello(en, texto, x=560, y=1060, tam=110, rot=-7):
    return {"accion": "sello", "en": en, "texto": texto, "x": x, "y": y, "rot": rot, "tam": tam}


def chip(en, texto, sub):
    return {"accion": "chip", "en": en, "texto": texto, "sub": sub}


def confeti(en):
    return {"accion": "confeti", "en": en}


def esc(texto, desde, hasta, etiqueta, placeholder="Escribe a la IA…"):
    return {"tipo": "escribir", "placeholder": placeholder, "texto": texto,
            "contador": {"desde": desde, "hasta": hasta, "etiqueta": etiqueta}}


def prog(cabecera, *filas):
    return {"tipo": "progreso", "cabecera": cabecera,
            "filas": [{"t": f, "icono": f[0]} if isinstance(f, str) else f for f in filas]}


def lst(app, etiqueta, *filas):
    return {"tipo": "lista", "app": app, "etiqueta": etiqueta, "filas": list(filas)}


def form(app, principal, saldo, boton, modal, campo, placeholder, texto, crear, inicial):
    return {"tipo": "formulario", "app": app, "principal": principal, "saldo": saldo, "boton": boton,
            "modal": modal, "campo": campo, "placeholder": placeholder, "texto": texto, "crear": crear,
            "inicial": inicial}


def cont(valor, cuenta, sufijo, meta, desde="", hasta=""):
    return {"tipo": "contador", "valor": valor, "cuenta": cuenta, "sufijo": sufijo, "meta": meta,
            "desde": desde, "hasta": hasta}


def paso(t, s, etq, sobre, texto, titulo, widget, marcas, eventos=()):
    return {"t": t, "s": s, "etq": etq, "sobre": sobre, "texto": texto, "titulo": titulo,
            "widget": widget, "marcas": marcas, "eventos": list(eventos)}
