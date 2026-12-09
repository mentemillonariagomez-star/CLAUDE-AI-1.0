"""Genera las listas de tomas de la serie de diciembre (100 Días Después).

Uso: python3 scripts/cuerpo/serie.py [habito ...]   (sin argumentos: todos)
Para cada hábito: escribe src/Cuerpo100/<h>.json anclando cada toma a una frase de su
voz (scripts/cuerpo/voces/<h>.stt.json), sincroniza la voz (voz.py), crea la música
(audio.py) y regenera src/Cuerpo100/serieDiciembre.ts para registrar las composiciones.
"""
import json, re, subprocess, sys, unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
NUM = {"uno": "1", "dos": "2", "tres": "3", "cuatro": "4", "cinco": "5", "diez": "10", "cincuenta": "50", "cien": "100", "treinta": "30", "sesenta": "60"}


def norma(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    t = re.sub(r"[^\w:]", "", t).rstrip(":")
    return NUM.get(t, t)


def S(pose, titulo, color="blanco", **k):
    return dict(escena="sala", pose=pose, titulo=titulo, color=color, **k)


def E(escena, titulo, color="blanco", **k):
    return dict(escena=escena, titulo=titulo, color=color, **k)


def hoja(n):
    return E("hoja", "", dia=n)


# Cada hábito: datos de la hoja/contador + lista de (frase donde empieza la toma, toma).
# "golpeEn": frase de la palabra donde cae el golpe (se convierte en golpePalabra).
def fin(base, ini, meta, extra_fant=None):
    f = dict(escena="fantasma", pose=base.get("pose", "pie"), titulo=base["fant"], color="oro", dia=100)
    if base.get("objeto"):
        f["objeto"] = base["objeto"]
    return [
        (base["frase_fant"], f),
        ("pero tu", S("pie", "OTRO TÚ.", pose2="fuerza", cara="sonrisa", dia=100, t=[meta, meta], meta=True)),
        ("empiezas", S("pie", "¿EMPIEZAS HOY?", "oro", cara="serio", dia=1, t=[ini, ini])),
    ]


H = {}

H["ducha-fria"] = dict(id="DuchaFria100Dias", habito="DUCHA FRÍA", subtitulo="CADA MAÑANA · 100 DÍAS", grafica="SEGUNDOS BAJO EL AGUA FRÍA", cartel="DUCHA FRÍA",
    cuenta=dict(fmt="seg", ini=10, meta=120, sufijo="/2:00"), tomas=[
    (None, S("pie", "DUCHA FRÍA\nCADA MAÑANA", objeto="ducha-fria", tiembla=0.6, cara="esfuerzo", dia=1, t=[0, 2])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="ducha-fria", rayos=True, dia=1, t=[2, 4], zoom=1.05)),
    ("dia 1", S("pie", "TE CORTA LA RESPIRACIÓN.", "rojo", objeto="ducha-fria", tiembla=1.3, cara="esfuerzo", dia=1, t=[4, 7])),
    ("gritas", E("organo", "GRITAS.", "rojo", organo="pulmones", modo="mal", etiqueta="PULMONES · RESPIRACIÓN")),
    ("y a los", S("pie", "ME RINDO.", pose2="caido", objeto="ducha-fria", cara="rendido", tiembla=1.3, dia=1, t=[9, 10], golpe=9, golpeEn="rindes")),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="ducha-fria", cara="serio", dia=2, t=[0, 6])),
    ("tu cuerpo", E("organo", "RESPIRAS CON CALMA.", "cian", organo="pulmones", modo="bien", etiqueta="PULMONES · RESPIRACIÓN")),
    ("dia 30", hoja(30)),
    ("te despiertas", S("pie", "DESPIERTO SIN CAFÉ.", "oro", objeto="ducha-fria", rayos=True, cara="serio", dia=30, t=[60, 66])),
    ("ya no", S("pie", "YA NO GRITAS.", objeto="ducha-fria", cara="tranquilo", dia=45, t=[80, 86])),
    ("dia 60", hoja(60)),
    ("el frio", E("cerebro", "MÁS ÁNIMO.", "oro", modo="calma", etiqueta="CEREBRO · ÁNIMO")),
    ("dia 100", hoja(100)),
    ("2", S("pie", "2 MINUTOS.", objeto="ducha-fria", cara="sonrisa", meta=True, dia=100, t=[114, 120])),
] + fin(dict(pose="pie", objeto="ducha-fria", fant="LA MISMA DUCHA.", frase_fant="la misma"), 10, 120))

H["flexiones"] = dict(id="Flexiones100Dias", habito="50 FLEXIONES", subtitulo="AL DÍA · 100 DÍAS", grafica="FLEXIONES SEGUIDAS", cartel="50 FLEXIONES",
    cuenta=dict(fmt="num", ini=12, meta=50, sufijo="/50"), tomas=[
    (None, S("flexiones", "50 FLEXIONES\nAL DÍA", cara="esfuerzo", dia=1, t=[0, 3])),
    ("durante", S("flexiones", "DURANTE 100 DÍAS.", rayos=True, cara="esfuerzo", dia=1, t=[3, 6], zoom=1.05)),
    ("dia 1", S("flexiones", "TE TIEMBLAN LOS BRAZOS.", "rojo", tiembla=1.2, cara="esfuerzo", dia=1, t=[6, 9])),
    ("el pecho", E("musculo", "EL PECHO ARDE.", "rojo", modo="limite", etiqueta="PECHO · FIBRAS MUSCULARES")),
    ("y en la", S("flexiones", "FLEXIÓN 12: AL SUELO.", pose2="suelo", cara="rendido", tiembla=1.4, dia=1, t=[11, 12], golpe=9, golpeEn="caes")),
    ("pero", S("pie", "OTRA VEZ.", "cian", pose2="plancha", cara="serio", dia=2, t=[0, 0])),
    ("tus brazos", S("flexiones", "BRAZOS: DESPIERTAN.", "cian", rayos=True, cara="esfuerzo", dia=8, t=[14, 18])),
    ("dia 30", hoja(30)),
    ("tu pecho", E("musculo", "PECHO MÁS FUERTE.", "oro", modo="repara", etiqueta="PECHO · FIBRAS REPARADAS")),
    ("ya no", S("flexiones", "YA NO TIEMBLAS.", cara="tranquilo", dia=45, t=[36, 40])),
    ("dia 60", hoja(60)),
    ("cargar", S("fuerza", "LAS BOLSAS: FÁCIL.", cara="sonrisa", dia=60, t=[45, 45])),
    ("dia 100", hoja(100)),
    ("50", S("flexiones", "50 SEGUIDAS.", cara="sonrisa", meta=True, dia=100, t=[47, 50])),
] + fin(dict(pose="flexiones", fant="LAS MISMAS FLEXIONES.", frase_fant="las mismas"), 12, 50))

H["celular"] = dict(id="Celular100Dias", habito="SIN CELULAR", subtitulo="1 H ANTES DE DORMIR · 100 DÍAS", grafica="MINUTOS DE PANTALLA DE NOCHE", cartel="SIN CELULAR",
    cuenta=dict(fmt="num", ini=60, meta=0, sufijo="MIN", etiqueta="PANTALLA"), tomas=[
    (None, S("acostado", "CERO CELULAR\nANTES DE DORMIR", objeto="cama", cara="serio", dia=1, t=[0, 0])),
    ("durante", S("acostado", "DURANTE 100 DÍAS.", objeto="cama", rayos=True, dia=1, t=[0, 0])),
    ("dia 1", S("acostado", "TU MANO LO BUSCA.", "rojo", pose2="acostadoCel", objeto="cama", cara="esfuerzo", dia=1, t=[0, 5])),
    ("das vueltas", E("cerebro", "DAS VUELTAS.", "rojo", modo="antojo", etiqueta="CEREBRO · ALERTA")),
    ("y a la", S("acostadoCel", "LO AGARRAS.", objeto="cama-cel", cara="rendido", dia=1, t=[25, 30])),
    ("pero", S("acostado", "OTRA VEZ.", "cian", objeto="cama", cara="serio", dia=2, t=[0, 0])),
    ("tu cerebro", E("cerebro", "TU CEREBRO SE APAGA.", "cian", modo="sueno", etiqueta="CEREBRO · MELATONINA")),
    ("dia 30", hoja(30)),
    ("te duermes", E("reloj", "TE DUERMES RÁPIDO.", "cian", hora="10:30", modo="noche", etiqueta="SUEÑO · HORA DE DORMIR")),
    ("ya no", S("acostado", "YA NO LO BUSCAS.", objeto="cama-zzz", cara="tranquilo", dia=45, t=[0, 0])),
    ("dia 60", hoja(60)),
    ("duermes", E("cerebro", "SUEÑO PROFUNDO.", "oro", modo="sueno", etiqueta="CEREBRO · DESCANSO")),
    ("dia 100", hoja(100)),
    ("1 hora", S("acostado", "1 HORA SIN PANTALLA.", objeto="cama-zzz", cara="sonrisa", meta=True, dia=100, t=[0, 0])),
] + fin(dict(pose="acostado", objeto="cama", fant="LA MISMA CAMA.", frase_fant="la misma"), 60, 0))

H["agua"] = dict(id="Agua100Dias", habito="2 L DE AGUA", subtitulo="AL DÍA · 100 DÍAS", grafica="LITROS AL DÍA", cartel="2 L DE AGUA",
    cuenta=dict(fmt="dec", ini=0.5, meta=2.0, sufijo="/2 L"), tomas=[
    (None, S("pie", "2 LITROS DE AGUA\nAL DÍA", objeto="vaso", cara="serio", dia=1, t=[0.1, 0.3])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="vaso", rayos=True, dia=1, t=[0.3, 0.4], zoom=1.05)),
    ("dia 1", S("camina", "AL BAÑO CADA HORA.", "rojo", cara="esfuerzo", dia=1, t=[0.4, 0.5])),
    ("te aburre", S("pie", "TE ABURRE EL SABOR.", "rojo", objeto="vaso", cara="esfuerzo", tiembla=0.6, dia=1, t=[0.5, 0.6])),
    ("y en la", S("pie", "ABRES UN REFRESCO.", objeto="lata", cara="rendido", dia=1, t=[0.6, 0.6])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="vaso", cara="serio", dia=2, t=[0.2, 0.6])),
    ("tu cuerpo", S("pie", "HIDRATADO DE VERDAD.", "cian", objeto="vaso", rayos=True, dia=8, t=[0.8, 1.0])),
    ("dia 30", hoja(30)),
    ("menos", E("cerebro", "MENOS DOLOR DE CABEZA.", "cian", modo="calma", etiqueta="CEREBRO · HIDRATACIÓN")),
    ("ya no", S("pie", "YA NO PIDES REFRESCO.", objeto="lata-no", cara="tranquilo", dia=45, t=[1.7, 1.8])),
    ("dia 60", hoja(60)),
    ("tu piel", E("glucosa", "MEJOR PIEL,\nMENOS ANTOJOS.", "oro", modo="estable", etiqueta="SANGRE · GLUCOSA")),
    ("dia 100", hoja(100)),
    ("2", S("pie", "2 LITROS.", objeto="vaso", cara="sonrisa", meta=True, dia=100, t=[1.9, 2.0])),
] + fin(dict(pose="pie", objeto="vaso", fant="LA MISMA AGUA.", frase_fant="la misma"), 0.5, 2.0))

H["cuerda"] = dict(id="Cuerda100Dias", habito="SALTAR LA CUERDA", subtitulo="5 MIN AL DÍA · 100 DÍAS", grafica="TIEMPO SALTANDO", cartel="SALTAR CUERDA",
    cuenta=dict(fmt="seg", ini=60, meta=300, sufijo="/5:00"), tomas=[
    (None, S("salta", "5 MINUTOS\nDE CUERDA", objeto="cuerda", cara="esfuerzo", dia=1, t=[0, 4])),
    ("durante", S("salta", "DURANTE 100 DÍAS.", objeto="cuerda", rayos=True, cara="esfuerzo", dia=1, t=[4, 8], zoom=1.05)),
    ("dia 1", S("salta", "TE ENREDAS.", "rojo", objeto="cuerda", tiembla=1, cara="esfuerzo", dia=1, t=[20, 30])),
    ("te falta", E("organo", "TE FALTA EL AIRE.", "rojo", organo="pulmones", modo="mal", etiqueta="PULMONES · RESPIRACIÓN")),
    ("y al", S("salta", "ME RINDO.", pose2="caido", cara="rendido", tiembla=1.3, dia=1, t=[55, 60], golpe=9, golpeEn="rindes")),
    ("pero", S("salta", "OTRA VEZ.", "cian", objeto="cuerda", cara="serio", dia=2, t=[0, 10])),
    ("tu corazon", E("corazon", "TU CORAZÓN BOMBEA MÁS.", "cian", modo="fuerte", etiqueta="CORAZÓN · BOMBEO")),
    ("dia 30", hoja(30)),
    ("tus pies", S("salta", "ENCUENTRAS EL RITMO.", objeto="cuerda", cara="esfuerzo", dia=30, t=[150, 160])),
    ("ya no", S("salta", "YA NO TE ENREDAS.", objeto="cuerda", cara="tranquilo", dia=45, t=[200, 210])),
    ("dia 60", hoja(60)),
    ("subes", E("escaleras", "ESCALERAS: SIN AHOGO.", "oro", etiqueta="PULMONES · RESPIRACIÓN")),
    ("dia 100", hoja(100)),
    ("5", S("salta", "5 MINUTOS SIN PARAR.", objeto="cuerda", cara="sonrisa", meta=True, dia=100, t=[294, 300])),
] + fin(dict(pose="salta", fant="LA MISMA CUERDA.", frase_fant="la misma"), 60, 300))

H["dormir"] = dict(id="Dormir100Dias", habito="DORMIR 8 HORAS", subtitulo="CADA NOCHE · 100 DÍAS", grafica="HORAS DE SUEÑO", cartel="DORMIR 8 H",
    cuenta=dict(fmt="dec", ini=5.5, meta=8, sufijo="/8 H"), tomas=[
    (None, S("acostado", "8 HORAS\nCADA NOCHE", objeto="cama-zzz", cara="tranquilo", dia=1, t=[5.5, 5.5])),
    ("durante", S("acostado", "DURANTE 100 DÍAS.", objeto="cama", rayos=True, dia=1, t=[5.5, 5.5])),
    ("dia 1", S("acostado", "MIRAS EL TECHO.", "rojo", objeto="cama", cara="esfuerzo", dia=1, t=[5.5, 5.5])),
    ("piensas", E("cerebro", "PIENSAS EN TODO.", "rojo", modo="antojo", etiqueta="CEREBRO · ALERTA")),
    ("y a la", E("reloj", "1 AM: DESPIERTO.", "rojo", hora="1:00", modo="noche", etiqueta="SUEÑO · INSOMNIO")),
    ("pero", S("acostado", "OTRA VEZ.", "cian", objeto="cama", cara="serio", dia=2, t=[6, 6])),
    ("tu reloj", E("reloj", "TU RELOJ SE AJUSTA.", "cian", hora="10:30", modo="noche", etiqueta="CUERPO · RELOJ INTERNO")),
    ("dia 30", hoja(30)),
    ("te duermes", S("acostado", "A LA MISMA HORA.", objeto="cama-zzz", cara="tranquilo", dia=30, t=[7, 7])),
    ("ya no", S("acostado", "YA NO NECESITAS ALARMA.", objeto="cama", cara="sonrisa", dia=45, t=[7.5, 7.5])),
    ("dia 60", hoja(60)),
    ("mas", E("cerebro", "MÁS MEMORIA.\nMEJOR HUMOR.", "oro", modo="calma", etiqueta="CEREBRO · MEMORIA")),
    ("dia 100", hoja(100)),
    ("8", S("acostado", "8 HORAS.", objeto="cama-zzz", cara="sonrisa", meta=True, dia=100, t=[8, 8])),
] + fin(dict(pose="acostado", objeto="cama", fant="LA MISMA ALMOHADA.", frase_fant="la misma"), 5.5, 8))

H["refrescos"] = dict(id="Refrescos100Dias", habito="SIN REFRESCOS", subtitulo="100 DÍAS", grafica="NIVEL DE ANTOJOS", cartel="SIN REFRESCOS",
    cuenta=dict(fmt="num", ini=10, meta=0, sufijo="/10", etiqueta="ANTOJOS"), tomas=[
    (None, S("pie", "CERO REFRESCOS", objeto="lata-no", cara="serio", dia=1, t=[10, 10])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="lata", rayos=True, dia=1, t=[10, 10], zoom=1.05)),
    ("dia 1", S("pie", "LA COMIDA NO SABE IGUAL.", "rojo", objeto="lata", tiembla=0.8, cara="esfuerzo", dia=1, t=[10, 10])),
    ("te duele", S("pie", "TE DUELE LA CABEZA.", "rojo", objeto="dolor", cara="esfuerzo", dia=2, t=[10, 10])),
    ("y al", S("pie", "DÍA 3: ABRES UNA LATA.", objeto="lata", cara="rendido", dia=3, t=[10, 10])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="lata-no", cara="serio", dia=4, t=[9, 8])),
    ("tu cuerpo", E("glucosa", "SIN MONTAÑAS DE AZÚCAR.", modo="montana", etiqueta="SANGRE · GLUCOSA")),
    ("dia 30", hoja(30)),
    ("menos", E("glucosa", "MÁS ENERGÍA.", "oro", modo="estable", etiqueta="SANGRE · GLUCOSA")),
    ("ya no", S("pie", "YA NO LO EXTRAÑAS.", objeto="fruta", cara="tranquilo", dia=45, t=[1, 1])),
    ("dia 60", hoja(60)),
    ("tus dientes", E("organo", "TU PANZA TE LO AGRADECE.", "cian", organo="estomago", modo="bien", etiqueta="ESTÓMAGO · DESINFLAMADO")),
    ("dia 100", hoja(100)),
    ("100", S("pie", "100 DÍAS SIN UNA LATA.", objeto="lata-no", cara="sonrisa", meta=True, dia=100, t=[0, 0])),
] + fin(dict(pose="pie", fant="LA MISMA COMIDA.", frase_fant="la misma"), 10, 0))

H["estirar"] = dict(id="Estirar100Dias", habito="ESTIRAMIENTOS", subtitulo="10 MIN AL DÍA · 100 DÍAS", grafica="CM HASTA EL SUELO", cartel="ESTIRAMIENTOS",
    cuenta=dict(fmt="num", ini=40, meta=0, sufijo="CM", etiqueta="AL SUELO"), tomas=[
    (None, S("estira-poco", "10 MINUTOS DE\nESTIRAMIENTOS", objeto="esterilla", cara="esfuerzo", dia=1, t=[42, 40])),
    ("durante", S("estira-poco", "DURANTE 100 DÍAS.", objeto="esterilla", rayos=True, dia=1, t=[40, 40], zoom=1.05)),
    ("dia 1", S("estira-poco", "NO LLEGAS NI A LAS RODILLAS.", "rojo", objeto="esterilla", tiembla=1, cara="esfuerzo", dia=1, t=[40, 40])),
    ("todo tira", E("musculo", "TODO TIRA.", "rojo", modo="limite", etiqueta="PIERNAS · ISQUIOTIBIALES")),
    ("y a los", S("agacharse", "ME RINDO.", pose2="caido", objeto="esterilla", cara="rendido", tiembla=1.2, dia=1, t=[40, 40], golpe=9, golpeEn="rindes")),
    ("pero", S("estira-poco", "OTRA VEZ.", "cian", objeto="esterilla", cara="serio", dia=2, t=[39, 38])),
    ("tus musculos", E("musculo", "MÚSCULOS SUELTOS.", "cian", modo="repara", etiqueta="PIERNAS · FIBRAS ELÁSTICAS")),
    ("dia 30", hoja(30)),
    ("tocas tus", S("estira", "TOCAS TUS TOBILLOS.", objeto="esterilla", cara="tranquilo", dia=30, t=[14, 12])),
    ("ya no", S("estira", "YA NO DUELE.", objeto="esterilla", cara="tranquilo", dia=45, t=[7, 6])),
    ("dia 60", hoja(60)),
    ("tu espalda", E("columna", "ESPALDA SIN RIGIDEZ.", "cian", modo="blindada", etiqueta="ESPALDA · COLUMNA")),
    ("dia 100", hoja(100)),
    ("tocas el", S("tocar", "MANOS AL SUELO.", objeto="esterilla", cara="sonrisa", meta=True, dia=100, t=[0, 0])),
] + fin(dict(pose="estira", objeto="esterilla", fant="EL MISMO ESTIRAMIENTO.", frase_fant="el mismo"), 40, 0))

H["leer"] = dict(id="Leer100Dias", habito="10 PÁGINAS", subtitulo="AL DÍA · 100 DÍAS", grafica="PÁGINAS AL DÍA", cartel="10 PÁGINAS",
    cuenta=dict(fmt="num", ini=4, meta=10, sufijo="/10 PÁG"), tomas=[
    (None, S("sentadoLee", "10 PÁGINAS\nAL DÍA", objeto="sofa+libro", cara="serio", dia=1, t=[0, 1])),
    ("durante", S("sentadoLee", "DURANTE 100 DÍAS.", objeto="sofa+libro", rayos=True, dia=1, t=[1, 1])),
    ("dia 1", S("sentadoLee", "LA MISMA LÍNEA 3 VECES.", "rojo", objeto="sofa+libro", cara="esfuerzo", dia=1, t=[1, 2])),
    ("miras", S("sentadoLee", "MIRAS EL CELULAR.", "rojo", objeto="sofa+libro-cel", cara="esfuerzo", dia=1, t=[2, 3])),
    ("y en la", S("sentadoLee", "PÁGINA 4: LO CIERRAS.", objeto="sofa+libro-cel", cara="rendido", dia=1, t=[4, 4])),
    ("pero", S("sentadoLee", "OTRA VEZ.", "cian", objeto="sofa+libro", cara="serio", dia=2, t=[0, 2])),
    ("tu cerebro", E("cerebro", "TU CEREBRO SE CONCENTRA.", "cian", modo="calma", etiqueta="CEREBRO · ATENCIÓN")),
    ("dia 30", hoja(30)),
    ("lees", S("sentadoLee", "SIN MIRAR EL TELÉFONO.", objeto="sofa+libro", cara="tranquilo", dia=30, t=[7, 8])),
    ("ya no", S("sentadoLee", "YA NO TE CUESTA.", objeto="sofa+libro", cara="tranquilo", dia=45, t=[9, 10])),
    ("dia 60", hoja(60)),
    ("tienes", E("cerebro", "MÁS IDEAS.\nHABLAS MEJOR.", "oro", modo="calma", etiqueta="CEREBRO · VOCABULARIO")),
    ("dia 100", hoja(100)),
    ("1", S("sentadoLee", "1.000 PÁGINAS.", objeto="sofa+libro", cara="sonrisa", meta=True, dia=100, t=[10, 10])),
] + fin(dict(pose="sentadoLee", objeto="sofa+libro", fant="EL MISMO LIBRO.", frase_fant="el mismo"), 4, 10))

H["cinco-am"] = dict(id="CincoAM100Dias", habito="LEVANTARTE A LAS 5", subtitulo="100 DÍAS", grafica="HORA DE DESPERTAR", cartel="5 AM",
    cuenta=dict(fmt="hora", ini=480, meta=300, sufijo="AM", etiqueta="DESPIERTAS"), tomas=[
    (None, S("acostado", "LEVANTARTE\nA LAS 5 AM", objeto="cama-5", cara="serio", dia=1, t=[480, 480])),
    ("durante", S("acostado", "DURANTE 100 DÍAS.", objeto="cama-5", rayos=True, dia=1, t=[480, 480])),
    ("dia 1", S("acostado", "SUENA LA ALARMA.", "rojo", objeto="cama-5", cara="esfuerzo", tiembla=0.6, dia=1, t=[480, 480])),
    ("la apagas", S("acostado", "HASTA LAS 8 AM.", objeto="cama-8", cara="rendido", dia=1, t=[480, 480])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="despertador-5", cara="serio", dia=2, t=[460, 450])),
    ("tu cuerpo", E("reloj", "CAMA MÁS TEMPRANO.", "cian", hora="9:30", modo="noche", etiqueta="CUERPO · RELOJ INTERNO")),
    ("dia 30", hoja(30)),
    ("te levantas", E("reloj", "ANTES QUE LA ALARMA.", "oro", hora="4:55", modo="dia", etiqueta="CUERPO · DESPERTAR")),
    ("ya no", S("pie", "YA NO LA APAGAS.", objeto="despertador-5", cara="tranquilo", dia=45, t=[320, 315])),
    ("dia 60", hoja(60)),
    ("2", S("sentadoLee", "2 HORAS EXTRA PARA TI.", "oro", objeto="sofa+libro", cara="sonrisa", dia=60, t=[305, 305])),
    ("dia 100", hoja(100)),
    ("las 5:00", S("pie", "5 AM, SIN ESFUERZO.", objeto="despertador-5", cara="sonrisa", meta=True, dia=100, t=[300, 300])),
] + fin(dict(pose="pie", fant="EL MISMO DÍA.", frase_fant="el mismo"), 480, 300))

H["barra"] = dict(id="Barra100Dias", habito="COLGARTE 1 MIN", subtitulo="AL DÍA · 100 DÍAS", grafica="SEGUNDOS COLGADO", cartel="COLGARSE",
    cuenta=dict(fmt="seg", ini=15, meta=60, sufijo="/1:00"), tomas=[
    (None, S("colgado", "1 MINUTO\nCOLGADO", objeto="barra", cara="esfuerzo", dia=1, t=[0, 2])),
    ("durante", S("colgado", "DURANTE 100 DÍAS.", objeto="barra", rayos=True, cara="esfuerzo", dia=1, t=[2, 4])),
    ("dia 1", S("colgado", "TE ARDEN LAS MANOS.", "rojo", objeto="barra", tiembla=1.2, cara="esfuerzo", dia=1, t=[6, 9])),
    ("los hombros", E("musculo", "LOS HOMBROS TIRAN.", "rojo", modo="limite", etiqueta="HOMBROS · TENDONES")),
    ("y a los", S("colgado", "15 SEGUNDOS: TE SUELTAS.", pose2="pie", objeto="barra", cara="rendido", tiembla=1.3, dia=1, t=[14, 15], golpe=9, golpeEn="sueltas")),
    ("pero", S("pie", "OTRA VEZ.", "cian", pose2="colgado", objeto="barra", cara="serio", dia=2, t=[0, 0])),
    ("tu agarre", E("musculo", "AGARRE MÁS FUERTE.", "cian", modo="repara", etiqueta="ANTEBRAZOS · AGARRE")),
    ("dia 30", hoja(30)),
    ("tus antebrazos", S("colgado", "ANTEBRAZOS DE ACERO.", "oro", objeto="barra", rayos=True, cara="esfuerzo", dia=30, t=[35, 40])),
    ("ya no", S("colgado", "YA NO TE SUELTAS.", objeto="barra", cara="tranquilo", dia=45, t=[46, 50])),
    ("dia 60", hoja(60)),
    ("tu espalda", E("columna", "ESPALDA ESTIRADA.", "cian", modo="despierta", etiqueta="ESPALDA · DESCOMPRESIÓN")),
    ("dia 100", hoja(100)),
    ("1 minuto", S("colgado", "1 MINUTO COMPLETO.", objeto="barra", cara="sonrisa", meta=True, dia=100, t=[57, 60])),
] + fin(dict(pose="colgado", objeto="barra", fant="LA MISMA BARRA.", frase_fant="la misma"), 15, 60))

H["meditar"] = dict(id="Meditar100Dias", habito="MEDITAR 10 MIN", subtitulo="AL DÍA · 100 DÍAS", grafica="TIEMPO EN CALMA", cartel="MEDITAR",
    cuenta=dict(fmt="seg", ini=180, meta=600, sufijo="/10:00"), tomas=[
    (None, S("meditar", "10 MINUTOS\nDE MEDITACIÓN", objeto="esterilla", cara="tranquilo", dia=1, t=[0, 10])),
    ("durante", S("meditar", "DURANTE 100 DÍAS.", objeto="esterilla", rayos=True, dia=1, t=[10, 20])),
    ("dia 1", S("meditar", "TU MENTE NO SE CALLA.", "rojo", objeto="esterilla", tiembla=0.7, cara="esfuerzo", dia=1, t=[60, 90])),
    ("te pica", E("cerebro", "TE PICA TODO.", "rojo", modo="antojo", etiqueta="CEREBRO · RUIDO MENTAL")),
    ("y al", S("meditar", "MINUTO 3: ABRES LOS OJOS.", objeto="esterilla", cara="rendido", dia=1, t=[175, 180])),
    ("pero", S("meditar", "OTRA VEZ.", "cian", objeto="esterilla", cara="serio", dia=2, t=[0, 20])),
    ("tu respiracion", E("organo", "RESPIRAS MÁS LENTO.", "cian", organo="pulmones", modo="bien", etiqueta="PULMONES · RESPIRACIÓN")),
    ("dia 30", hoja(30)),
    ("el estres", E("cerebro", "EL ESTRÉS BAJA.", "cian", modo="calma", etiqueta="CEREBRO · ESTRÉS")),
    ("ya no", S("meditar", "YA NO TE DESESPERAS.", objeto="esterilla", cara="tranquilo", dia=45, t=[480, 500])),
    ("dia 60", hoja(60)),
    ("duermes", E("cerebro", "MEJOR SUEÑO. MÁS CALMA.", "oro", modo="sueno", etiqueta="CEREBRO · DESCANSO")),
    ("dia 100", hoja(100)),
    ("10", S("meditar", "10 MINUTOS EN SILENCIO.", objeto="esterilla", cara="sonrisa", meta=True, dia=100, t=[590, 600])),
] + fin(dict(pose="meditar", objeto="esterilla", fant="EL MISMO SILENCIO.", frase_fant="el mismo"), 180, 600))

H["comida-rapida"] = dict(id="ComidaRapida100Dias", habito="SIN COMIDA RÁPIDA", subtitulo="100 DÍAS", grafica="NIVEL DE ANTOJOS", cartel="SIN COMIDA RÁPIDA",
    cuenta=dict(fmt="num", ini=10, meta=0, sufijo="/10", etiqueta="ANTOJOS"), tomas=[
    (None, S("pie", "CERO COMIDA\nRÁPIDA", objeto="hamburguesa-no", cara="serio", dia=1, t=[10, 10])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="hamburguesa", rayos=True, dia=1, t=[10, 10], zoom=1.05)),
    ("dia 1", S("pie", "HUELES PAPAS FRITAS.", "rojo", objeto="hamburguesa", tiembla=1, cara="esfuerzo", dia=1, t=[10, 10])),
    ("y en la", S("pie", "PIDES UNA HAMBURGUESA.", objeto="hamburguesa", cara="rendido", dia=1, t=[10, 10])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="hamburguesa-no", cara="serio", dia=2, t=[9, 8])),
    ("tu estomago", E("organo", "TU ESTÓMAGO SE DESINFLAMA.", "cian", organo="estomago", modo="bien", etiqueta="ESTÓMAGO · INFLAMACIÓN")),
    ("dia 30", hoja(30)),
    ("cocinas", S("pie", "COCINAS EN CASA.", objeto="fruta", cara="tranquilo", dia=30, t=[3, 3])),
    ("ya no", S("pie", "YA NO LA EXTRAÑAS.", objeto="hamburguesa-no", cara="tranquilo", dia=45, t=[2, 1])),
    ("dia 60", hoja(60)),
    ("mas energia", E("glucosa", "MÁS ENERGÍA.\nMÁS DINERO.", "oro", modo="estable", etiqueta="SANGRE · GLUCOSA")),
    ("dia 100", hoja(100)),
    ("100", S("pie", "100 DÍAS COCINANDO.", objeto="fruta", cara="sonrisa", meta=True, dia=100, t=[0, 0])),
] + fin(dict(pose="pie", fant="LA MISMA HAMBRE.", frase_fant="la misma"), 10, 0))

H["caminar-comer"] = dict(id="CaminarComer100Dias", habito="CAMINAR AL COMER", subtitulo="10 MIN · 100 DÍAS", grafica="MINUTOS CAMINANDO AL DÍA", cartel="CAMINAR",
    cuenta=dict(fmt="num", ini=10, meta=30, sufijo="/30 MIN"), tomas=[
    (None, S("camina", "CAMINAR 10 MIN\nDESPUÉS DE COMER", cara="serio", dia=1, t=[0, 3])),
    ("durante", S("camina", "DURANTE 100 DÍAS.", rayos=True, dia=1, t=[3, 5], zoom=1.05)),
    ("dia 1", S("camina", "TE PESA LA PANZA.", "rojo", tiembla=1, cara="esfuerzo", dia=1, t=[5, 6])),
    ("quieres", E("organo", "QUIERES EL SOFÁ.", "rojo", organo="estomago", modo="mal", etiqueta="ESTÓMAGO · DIGESTIÓN")),
    ("y despues", S("camina", "ME RINDO.", pose2="sentado", objeto="sofa", cara="rendido", tiembla=1, dia=1, t=[6, 7], golpe=9, golpeEn="rindes")),
    ("pero", S("camina", "OTRA VEZ.", "cian", cara="serio", dia=2, t=[0, 5])),
    ("tus musculos", E("musculo", "TUS MÚSCULOS USAN EL AZÚCAR.", "cian", modo="repara", etiqueta="PIERNAS · AZÚCAR → ENERGÍA")),
    ("dia 30", hoja(30)),
    ("menos", S("camina", "MENOS PESADEZ.", cara="tranquilo", dia=30, t=[22, 24])),
    ("ya no", S("camina", "YA NO BUSCAS EL SOFÁ.", cara="tranquilo", dia=45, t=[26, 27])),
    ("dia 60", hoja(60)),
    ("tu energia", E("glucosa", "ENERGÍA ESTABLE.", "oro", modo="estable", etiqueta="SANGRE · GLUCOSA")),
    ("dia 100", hoja(100)),
    ("30", S("camina", "30 MINUTOS EXTRA.", cara="sonrisa", meta=True, dia=100, t=[29, 30])),
] + fin(dict(pose="camina", fant="LA MISMA COMIDA.", frase_fant="la misma"), 10, 30))

H["redes"] = dict(id="Redes100Dias", habito="MENOS REDES", subtitulo="MÁX 30 MIN · 100 DÍAS", grafica="MINUTOS EN REDES AL DÍA", cartel="MENOS REDES",
    cuenta=dict(fmt="num", ini=180, meta=30, sufijo="MIN", etiqueta="REDES"), tomas=[
    (None, S("sentadoLee", "MÁXIMO 30 MIN\nDE REDES", objeto="sofa+sofa-cel", cara="serio", dia=1, t=[0, 10])),
    ("durante", S("sentadoLee", "DURANTE 100 DÍAS.", objeto="sofa+sofa-cel", rayos=True, dia=1, t=[10, 20])),
    ("dia 1", S("sentadoLee", "LA ABRES SIN DARTE CUENTA.", "rojo", objeto="sofa+sofa-cel", cara="esfuerzo", dia=1, t=[20, 60])),
    ("y al", S("sentadoLee", "3 HORAS DE VIDEOS.", objeto="sofa+sofa-cel", cara="rendido", dia=1, t=[160, 180])),
    ("pero", S("sentado", "OTRA VEZ.", "cian", objeto="sofa", cara="serio", dia=2, t=[0, 20])),
    ("tu cerebro", E("cerebro", "TU CEREBRO DEJA DE PEDIR MÁS.", "cian", modo="calma", etiqueta="CEREBRO · DOPAMINA")),
    ("dia 30", hoja(30)),
    ("te aburres", S("sentadoLee", "TE ABURRES MENOS.", objeto="sofa+libro", cara="tranquilo", dia=30, t=[50, 50])),
    ("ya no", S("pie", "YA NO LA ABRES SIN QUERER.", objeto="celular-no", cara="tranquilo", dia=45, t=[35, 35])),
    ("dia 60", hoja(60)),
    ("terminas", E("cerebro", "MÁS ENFOQUE. MEJOR SUEÑO.", "oro", modo="sueno", etiqueta="CEREBRO · ENFOQUE")),
    ("dia 100", hoja(100)),
    ("2", S("pie", "2 HORAS Y MEDIA LIBRES.", objeto="celular-no", cara="sonrisa", meta=True, dia=100, t=[30, 30])),
] + fin(dict(pose="pie", objeto="celular-mesa", fant="EL MISMO CELULAR.", frase_fant="el mismo"), 180, 30))

H["alcohol"] = dict(id="Alcohol100Dias", habito="SIN ALCOHOL", subtitulo="100 DÍAS", grafica="GANAS DE BEBER", cartel="SIN ALCOHOL",
    cuenta=dict(fmt="num", ini=10, meta=0, sufijo="/10", etiqueta="GANAS"), tomas=[
    (None, S("pie", "CERO ALCOHOL", objeto="cerveza-no", cara="serio", dia=1, t=[10, 10])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="cerveza", rayos=True, dia=1, t=[10, 10], zoom=1.05)),
    ("dia 1", S("pie", "ES VIERNES.", "rojo", objeto="cerveza", tiembla=0.8, cara="esfuerzo", dia=1, t=[10, 10])),
    ("todos", E("organo", "TODOS BRINDAN.", "rojo", organo="higado", modo="mal", etiqueta="HÍGADO · SOBRECARGA")),
    ("y en la", S("pie", "TE RINDES.", objeto="cerveza", cara="rendido", dia=1, t=[10, 10])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="cerveza-no", cara="serio", dia=2, t=[9, 8])),
    ("tu higado", E("organo", "TU HÍGADO DESCANSA.", "cian", organo="higado", modo="bien", etiqueta="HÍGADO · RECUPERACIÓN")),
    ("dia 30", hoja(30)),
    ("duermes", E("cerebro", "SUEÑO PROFUNDO.", "cian", modo="sueno", etiqueta="CEREBRO · DESCANSO")),
    ("ya no", S("pie", "YA NO LA EXTRAÑAS.", objeto="cerveza-no", cara="tranquilo", dia=45, t=[2, 1])),
    ("dia 60", hoja(60)),
    ("menos", E("organo", "MENOS HINCHAZÓN.\nMÁS DINERO.", "oro", organo="estomago", modo="bien", etiqueta="CUERPO · INFLAMACIÓN")),
    ("dia 100", hoja(100)),
    ("100", S("pie", "100 DÍAS SIN UNA COPA.", objeto="cerveza-no", cara="sonrisa", meta=True, dia=100, t=[0, 0])),
] + fin(dict(pose="pie", fant="EL MISMO FIN DE SEMANA.", frase_fant="el mismo"), 10, 0))


def construir(h):
    d = H[h]
    pal = [w for w in json.load(open(RAIZ / f"scripts/cuerpo/voces/{h}.stt.json"))["words"] if w["type"] == "word"]
    toks = [norma(w["text"]) for w in pal]

    def buscar(frase, desde):
        f = [norma(x) for x in frase.split()]
        for i in range(desde, len(toks)):
            if toks[i:i + len(f)] == f:
                return i
        raise SystemExit(f"{h}: no encuentro «{frase}» desde la palabra {desde}: {' '.join(toks[desde:])}")

    tomas, cur = [], 0
    for frase, t in d["tomas"]:
        t = dict(t, dur=30)
        i = 0 if frase is None else buscar(frase, cur + (1 if tomas else 0))
        t["palabra"] = i
        if "golpeEn" in t:
            t["golpePalabra"] = buscar(t.pop("golpeEn"), i)
        tomas.append(t); cur = i
    g = {k: d[k] for k in ("habito", "subtitulo", "grafica", "cartel", "cuenta", "pro") if k in d}
    g["tomas"] = tomas
    json.dump(g, open(RAIZ / f"src/Cuerpo100/{h}.json", "w"), ensure_ascii=False, indent=1)
    subprocess.run(["python3", "scripts/cuerpo/voz.py", h, f"scripts/cuerpo/voces/{h}.mp3"], check=True, cwd=RAIZ)
    subprocess.run(["python3", "scripts/cuerpo/audio.py", f"{h}-voz"], check=True, cwd=RAIZ)


def registro():
    hechos = [h for h in H if (RAIZ / f"src/Cuerpo100/{h}-voz.json").exists()]
    var = lambda h: "g_" + h.replace("-", "_")
    lineas = ["// Generado por scripts/cuerpo/serie.py: videos de la serie de diciembre."]
    lineas += [f'import {var(h)} from "./{h}-voz.json";' for h in hechos]
    lineas += ["", "export const SERIE_DICIEMBRE = ["]
    lineas += [f'  {{ id: "{H[h]["id"]}", slug: "{h}-voz", guion: {var(h)} }},' for h in hechos]
    lineas += ["];", ""]
    (RAIZ / "src/Cuerpo100/serieDiciembre.ts").write_text("\n".join(lineas))
    return hechos


if __name__ == "__main__":
    for h in sys.argv[1:] or list(H):
        construir(h)
    print("registrados:", ", ".join(H[h]["id"] for h in registro()))
