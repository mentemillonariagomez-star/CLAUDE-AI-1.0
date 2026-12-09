"""Tomas de la serie de febrero (20 hábitos, formato PRO) de 100 Días Después.

Uso: python3 scripts/cuerpo/febrero.py [habito ...]   (sin argumentos: todos)
Formato PRO: gancho "DÍA 1 vs DÍA 100", candado del día 60, subtítulos palabra a palabra,
barra de progreso, flash en cada corte, revelación del día 60 y llamada a comentar.
Usa las piezas de serie.py y regenera src/Cuerpo100/serieFebrero.ts.
"""
import json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import serie
from serie import E, S, RAIZ

serie.NUM.update({"siete": "7", "ocho": "8"})


def gancho(titulo, a, b, unidad, **k):
    return [
        (None, E("versus", titulo, "blanco", pose=a, pose2=b, etiqueta=unidad, **k)),
        ("el dia 60", E("candado", "")),
    ]


def cierre(frase, fant, ini, meta, pose="pie", objeto=None):
    f = dict(escena="fantasma", pose=pose, titulo=fant, color="oro", dia=100)
    if objeto:
        f["objeto"] = objeto
    return [
        (frase, f),
        ("pero tu", S("pie", "OTRO TÚ.", pose2="fuerza", cara="sonrisa", dia=100, t=[meta, meta], meta=True)),
        ("comenta", S("pie", "¿EMPIEZAS HOY?", "oro", cara="serio", dia=1, t=[ini, ini], cta=True)),
    ]


def P(id, habito, subtitulo, grafica, cuenta, tomas):
    return dict(id=id, habito=habito, subtitulo=subtitulo, grafica=grafica, cartel=habito, cuenta=cuenta, pro=True, tomas=tomas)


R = dict(revela=True)
H = {}

H["fumar"] = P("Fumar100Dias", "DEJAR DE FUMAR", "100 DÍAS", "CIGARROS EVITADOS", dict(fmt="num", ini=0, meta=2000, etiqueta="EVITADOS"),
    gancho("DEJAR DE FUMAR\n100 DÍAS", "encorvado", "fuerza", "CIGARROS EVITADOS", objeto="cigarros", objetoB="cigarros-no") + [
    ("dia 1", S("pie", "TE TIEMBLAN LAS MANOS.", "rojo", objeto="cigarros", tiembla=1.4, cara="esfuerzo", dia=1, t=[0, 0])),
    ("estas", E("cerebro", "MAL HUMOR.", "rojo", modo="antojo", etiqueta="CEREBRO · ABSTINENCIA", dia=1)),
    ("y en la", S("pie", "DE NOCHE: TE FUMAS UNO.", pose2="encorvado", mano="cigarro", objeto="cigarros", cara="rendido", dia=1, t=[0, 0], golpe=9, golpeEn="fumas")),
    ("pero al", S("pie", "OTRA VEZ.", "cian", objeto="cigarros-no", cara="serio", dia=2, t=[0, 20])),
    ("dia 7", E("paladar", "LA COMIDA VUELVE\nA SABER.", "cian", etiqueta="PALADAR · SABOR", dia=7)),
    ("dia 30", E("escaleras", "ESCALERAS SIN TOSER.", etiqueta="PULMONES · MÁS AIRE", dia=30)),
    ("ya no", S("pie", "YA NO BUSCAS\nEL ENCENDEDOR.", objeto="cigarros-no", cara="tranquilo", dia=45, t=[900, 900])),
    ("el dia 60", E("organo", "TUS PULMONES SE\nLIMPIAN SOLOS.", "oro", organo="pulmones", modo="bien", etiqueta="PULMONES · LIMPIEZA", dia=60, **R)),
    ("dia 100", S("pie", "2.000 CIGARROS\nQUE NO FUMASTE.", objeto="cigarros-no", cara="sonrisa", meta=True, dia=100, t=[2000, 2000])),
] + cierre("el mismo", "EL MISMO CAFÉ.", 0, 2000, objeto="taza"))

H["dominadas"] = P("Dominadas100Dias", "DOMINADAS", "CADA DÍA · 100 DÍAS", "DOMINADAS SEGUIDAS", dict(fmt="num", ini=0, meta=10, sufijo="/10"),
    gancho("DOMINADAS\n100 DÍAS", "colgado", "dominadaArriba", "DOMINADAS", objeto="barra") + [
    ("dia 1", S("colgado", "TE CUELGAS DE LA BARRA.", "rojo", objeto="barra", tiembla=1.2, cara="esfuerzo", dia=1, t=[0, 0])),
    ("tiras", E("musculo", "TIRAS CON TODO.", "rojo", modo="limite", etiqueta="ESPALDA · DORSALES", dia=1)),
    ("y no", S("colgado", "NI 1 CENTÍMETRO.", pose2="caido", objeto="barra", cara="rendido", tiembla=1.3, dia=1, t=[0, 0], golpe=9, golpeEn="subes")),
    ("pero al", S("colgado", "OTRA VEZ.", "cian", objeto="barra", cara="esfuerzo", tiembla=0.8, dia=2, t=[0, 0])),
    ("dia 7", S("colgado", "TUS MANOS YA\nNO RESBALAN.", "cian", objeto="barra", cara="serio", dia=7, t=[0, 0])),
    ("dia 30", S("dominadas", "¡TU PRIMERA DOMINADA!", objeto="barra", cara="esfuerzo", rayos=True, dia=30, t=[0, 1])),
    ("ya no te", S("dominadas", "YA NO TE QUEDAS\nCOLGADO.", objeto="barra", cara="tranquilo", dia=45, t=[1, 4])),
    ("el dia 60", E("musculo", "ESPALDA MÁS ANCHA.", "oro", modo="repara", etiqueta="ESPALDA · DORSALES", dia=60, **R)),
    ("dia 100", S("dominadas", "10 DOMINADAS SEGUIDAS.", objeto="barra", cara="sonrisa", meta=True, dia=100, t=[9, 10])),
] + cierre("la misma", "LA MISMA BARRA.", 0, 10, pose="colgado", objeto="barra"))

H["ayuno"] = P("Ayuno100Dias", "AYUNO 16 H", "100 DÍAS", "HORAS DE AYUNO", dict(fmt="num", ini=0, meta=16, sufijo="/16 H"),
    gancho("AYUNO DE 16 HORAS\n100 DÍAS", "encorvado", "fuerza", "HORAS DE AYUNO", objeto="refri") + [
    ("dia 1", E("organo", "TE RUGE EL ESTÓMAGO.", "rojo", organo="estomago", modo="mal", etiqueta="ESTÓMAGO · HAMBRE", dia=1)),
    ("te duele", S("encorvado", "TE DUELE LA CABEZA.", "rojo", tiembla=1.2, cara="esfuerzo", dia=1, t=[6, 8])),
    ("y a las", S("pie", "10 PM: ABRES EL REFRI.", pose2="encorvado", objeto="refri", cara="rendido", dia=1, t=[8, 8], golpe=9, golpeEn="abres")),
    ("pero al", S("pie", "OTRA VEZ.", "cian", objeto="refri", cara="serio", dia=2, t=[0, 10])),
    ("dia 7", E("glucosa", "EL HAMBRE SE\nCALMA SOLA.", "cian", modo="estable", etiqueta="GLUCOSA · ESTABLE", dia=7)),
    ("dia 30", E("reloj", "MEDIODÍA SIN ANSIEDAD.", hora="12:00 PM", modo="dia", etiqueta="12:00 · TRANQUILO", dia=30)),
    ("ya no", S("pie", "YA NO PICAS\nENTRE COMIDAS.", objeto="refri", cara="tranquilo", dia=45, t=[16, 16])),
    ("el dia 60", E("organo", "QUEMAS GRASA\nCOMO ENERGÍA.", "oro", organo="higado", modo="bien", etiqueta="HÍGADO · QUEMA GRASA", dia=60, **R)),
    ("dia 100", S("pie", "1.600 HORAS DE AYUNO.", cara="sonrisa", meta=True, dia=100, t=[16, 16])),
] + cierre("el mismo", "EL MISMO RELOJ.", 0, 16))

H["yoga"] = P("Yoga100Dias", "YOGA 15 MIN", "AL DÍA · 100 DÍAS", "MINUTOS DE YOGA", dict(fmt="num", ini=0, meta=15, sufijo="/15 MIN"),
    gancho("15 MIN DE YOGA\n100 DÍAS", "caido", "arbol", "MINUTOS DE YOGA", objeto="esterilla", caraB="tranquilo") + [
    ("dia 1", S("estira-poco", "NO LLEGAS NI A\nTUS RODILLAS.", "rojo", objeto="esterilla", cara="esfuerzo", dia=1, t=[0, 1])),
    ("te tiemblan", S("perro", "TE TIEMBLAN\nLOS BRAZOS.", "rojo", objeto="esterilla", tiembla=1.5, cara="esfuerzo", dia=1, t=[1, 2])),
    ("y en la", S("arbol", "SEGUNDA POSTURA:\nAL SUELO.", pose2="caido", objeto="esterilla", cara="rendido", tiembla=1.3, dia=1, t=[2, 3], golpe=9, golpeEn="caes")),
    ("pero al", S("yoga", "OTRA VEZ.", "cian", objeto="esterilla", cara="serio", dia=2, t=[0, 5])),
    ("dia 7", E("cerebro", "RESPIRAS MÁS LENTO.", "cian", modo="calma", etiqueta="CEREBRO · CALMA", dia=7)),
    ("dia 30", S("guerrero", "SIN TEMBLAR.", objeto="esterilla", cara="tranquilo", dia=30, t=[10, 15])),
    ("ya no", S("arbol", "YA NO TE CAES.", objeto="esterilla", cara="tranquilo", dia=45, t=[15, 15])),
    ("el dia 60", E("columna", "ADIÓS DOLOR\nDE ESPALDA.", "oro", modo="blindada", etiqueta="COLUMNA · SIN DOLOR", dia=60, **R)),
    ("dia 100", S("yoga", "25 HORAS DE YOGA.", objeto="esterilla", cara="sonrisa", meta=True, dia=100, t=[15, 15])),
] + cierre("el mismo", "EL MISMO TAPETE.", 0, 15, pose="arbol", objeto="esterilla"))

H["fruta"] = P("Fruta100Dias", "2 FRUTAS", "AL DÍA · 100 DÍAS", "FRUTAS AL DÍA", dict(fmt="num", ini=0, meta=2, sufijo="/2"),
    gancho("2 FRUTAS AL DÍA\n100 DÍAS", "encorvado", "fuerza", "FRUTAS AL DÍA", objeto="galletas", objetoB="frutero") + [
    ("dia 1", S("pie", "SE TE OLVIDA.", "rojo", objeto="frutero", cara="serio", dia=1, t=[0, 0])),
    ("te da", S("encorvado", "FLOJERA DE PELARLA.", "rojo", objeto="frutero", cara="rendido", dia=1, t=[0, 0])),
    ("y en la", S("sentadoCome", "EN LA TARDE: GALLETAS.", objeto="silla+galletas", cara="rendido", tiembla=0.6, dia=1, t=[0, 0], golpe=9, golpeEn="comes")),
    ("pero al", S("pie", "OTRA VEZ.", "cian", objeto="frutero", cara="serio", dia=2, t=[1, 2])),
    ("dia 7", E("organo", "VAS MEJOR AL BAÑO.", "cian", organo="estomago", modo="bien", etiqueta="DIGESTIÓN · FIBRA", dia=7)),
    ("dia 30", E("cerebro", "MANZANA EN VEZ\nDE DULCE.", modo="calma", etiqueta="ANTOJOS · BAJO CONTROL", dia=30)),
    ("ya no", S("pie", "YA NO SE TE OLVIDA.", objeto="frutero", cara="tranquilo", dia=45, t=[2, 2])),
    ("el dia 60", E("corazon", "TE ENFERMAS MENOS\nQUE NUNCA.", "oro", modo="fuerte", etiqueta="DEFENSAS · AL MÁXIMO", dia=60, **R)),
    ("dia 100", S("pie", "200 FRUTAS.", objeto="frutero", cara="sonrisa", meta=True, dia=100, t=[2, 2])),
] + cierre("el mismo", "EL MISMO FRUTERO.", 0, 2, objeto="frutero"))

H["quejas"] = P("Quejas100Dias", "CERO QUEJAS", "100 DÍAS", "QUEJAS AL DÍA", dict(fmt="num", ini=30, meta=0, sufijo="/DÍA", etiqueta="QUEJAS"),
    gancho("CERO QUEJAS\n100 DÍAS", "pie", "fuerza", "QUEJAS AL DÍA", objeto="queja", objetoB="queja-no", cara="esfuerzo") + [
    ("dia 1", S("pie", "TE QUEJAS DEL TRÁFICO.", "rojo", objeto="queja", cara="esfuerzo", tiembla=0.8, dia=1, t=[5, 12])),
    ("del clima", S("pie", "DEL CLIMA...", "rojo", objeto="queja", cara="esfuerzo", tiembla=0.8, dia=1, t=[12, 20])),
    ("y antes", S("pie", "PIERDES LA CUENTA.", pose2="encorvado", objeto="queja", cara="rendido", dia=1, t=[20, 30], golpe=9, golpeEn="perdiste")),
    ("pero al", S("pie", "OTRA VEZ.", "cian", cara="serio", dia=2, t=[25, 25])),
    ("dia 7", E("cerebro", "NOTAS CADA QUEJA.", "cian", modo="calma", etiqueta="CEREBRO · ATENCIÓN", dia=7)),
    ("dia 30", S("pie", "SOLUCIONES,\nNO CULPABLES.", objeto="idea", cara="serio", dia=30, t=[5, 5])),
    ("ya no", S("pie", "YA NO TE QUEJAS\nPOR TODO.", objeto="queja-no", cara="tranquilo", dia=45, t=[2, 2])),
    ("el dia 60", S("pie", "LA GENTE QUIERE\nESTAR CERCA DE TI.", "oro", objeto="amigos+corazones", cara="sonrisa", dia=60, t=[1, 1], **R)),
    ("dia 100", S("pie", "100 DÍAS SIN QUEJARTE.", objeto="queja-no", cara="sonrisa", meta=True, dia=100, t=[0, 0])),
] + cierre("el mismo", "EL MISMO TRÁFICO.", 30, 0))

H["saltos"] = P("Saltos100Dias", "100 SALTOS", "AL DÍA · 100 DÍAS", "SALTOS SEGUIDOS", dict(fmt="num", ini=30, meta=100, sufijo="/100"),
    gancho("100 SALTOS DE TIJERA\n100 DÍAS", "encorvado", "tijeras", "SALTOS SEGUIDOS") + [
    ("dia 1", S("tijeras", "TE FALTA EL AIRE.", "rojo", cara="esfuerzo", tiembla=1, dia=1, t=[0, 12])),
    ("te arden", E("musculo", "ARDEN LAS PANTORRILLAS.", "rojo", modo="limite", etiqueta="PANTORRILLAS · ÁCIDO", dia=1)),
    ("y en el", S("tijeras", "SALTO 30: TE DETIENES.", pose2="encorvado", cara="rendido", tiembla=1.3, dia=1, t=[25, 30], golpe=9, golpeEn="detienes")),
    ("pero al", S("tijeras", "OTRA VEZ.", "cian", cara="esfuerzo", dia=2, t=[0, 15])),
    ("dia 7", E("corazon", "EL CORAZÓN SE\nRECUPERA RÁPIDO.", "cian", modo="fuerte", etiqueta="CORAZÓN · RECUPERACIÓN", dia=7)),
    ("dia 30", S("tijeras", "100 SEGUIDOS.", cara="esfuerzo", rayos=True, dia=30, t=[90, 100])),
    ("ya no", S("tijeras", "YA NO TE DETIENES.", cara="tranquilo", dia=45, t=[100, 100])),
    ("el dia 60", E("columna", "HUESOS MÁS FUERTES.", "oro", modo="blindada", etiqueta="HUESOS · DENSIDAD", dia=60, **R)),
    ("dia 100", S("tijeras", "10.000 SALTOS.", cara="sonrisa", meta=True, dia=100, t=[100, 100])),
] + cierre("la misma", "LA MISMA SALA.", 30, 100, pose="tijeras"))

H["sal"] = P("Sal100Dias", "MENOS SAL", "100 DÍAS", "GRAMOS DE SAL AL DÍA", dict(fmt="num", ini=10, meta=5, sufijo="G", etiqueta="SAL"),
    gancho("MENOS SAL\n100 DÍAS", "encorvado", "fuerza", "GRAMOS DE SAL AL DÍA", objeto="salero-echa", objetoB="salero-no") + [
    ("dia 1", S("sentadoCome", "TODO TE SABE A NADA.", "rojo", objeto="silla+salero", cara="serio", dia=1, t=[10, 10])),
    ("buscas", S("pie", "BUSCAS EL SALERO.", "rojo", objeto="salero", cara="esfuerzo", dia=1, t=[10, 10])),
    ("y en la", S("pie", "UN PUÑADO DE SAL.", pose2="encorvado", objeto="salero-echa", cara="rendido", dia=1, t=[10, 14], golpe=9, golpeEn="punado")),
    ("pero al", S("pie", "OTRA VEZ.", "cian", objeto="salero-no", cara="serio", dia=2, t=[10, 9])),
    ("dia 7", E("musculo", "TOBILLOS DESHINCHADOS.", "cian", modo="repara", etiqueta="TOBILLOS · SIN RETENCIÓN", dia=7)),
    ("dia 30", E("paladar", "LA COMIDA DE LA\nCALLE: SALADÍSIMA.", etiqueta="PALADAR · SE REINICIA", dia=30)),
    ("ya no", S("pie", "YA NO BUSCAS\nEL SALERO.", objeto="salero-no", cara="tranquilo", dia=45, t=[5, 5])),
    ("el dia 60", E("corazon", "TU PRESIÓN BAJA.", "oro", modo="fuerte", etiqueta="PRESIÓN · NORMAL", dia=60, **R)),
    ("dia 100", S("pie", "100 DÍAS CUIDANDO\nTU CORAZÓN.", objeto="salero-no", cara="sonrisa", meta=True, dia=100, t=[5, 5])),
] + cierre("el mismo", "EL MISMO SALERO.", 10, 5, objeto="salero"))

H["boxeo"] = P("Boxeo100Dias", "BOXEO DE SOMBRA", "5 MIN · 100 DÍAS", "TIEMPO BOXEANDO", dict(fmt="seg", ini=120, meta=300, sufijo="/5:00"),
    gancho("BOXEO DE SOMBRA\n100 DÍAS", "sentado", "boxeo", "MINUTOS BOXEANDO", caraB="esfuerzo") + [
    ("dia 1", S("boxeo", "SE CANSAN LOS BRAZOS.", "rojo", cara="esfuerzo", tiembla=1, dia=1, t=[0, 40])),
    ("bajas", S("guardia", "BAJAS LA GUARDIA.", "rojo", pose2="pie", cara="esfuerzo", tiembla=1.2, dia=1, t=[60, 100])),
    ("y al", S("boxeo", "MINUTO 2: TE SIENTAS.", pose2="sentado", cara="rendido", tiembla=1.3, dia=1, t=[110, 120], golpe=9, golpeEn="sientas")),
    ("pero al", S("boxeo", "OTRA VEZ.", "cian", cara="esfuerzo", dia=2, t=[0, 30])),
    ("dia 7", S("boxeo", "GOLPES MÁS RÁPIDOS.", "cian", cara="esfuerzo", rayos=True, dia=7, t=[150, 170])),
    ("dia 30", S("boxeo", "5 MINUTOS CON\nLA GUARDIA ARRIBA.", cara="serio", dia=30, t=[280, 300])),
    ("ya no", S("guardia", "YA NO TE SIENTAS.", cara="tranquilo", dia=45, t=[300, 300])),
    ("el dia 60", E("cerebro", "SUELTAS TODO\nEL ESTRÉS.", "oro", modo="calma", etiqueta="CEREBRO · CERO ESTRÉS", dia=60, **R)),
    ("dia 100", S("boxeo", "50.000 GOLPES.", cara="sonrisa", meta=True, dia=100, t=[300, 300])),
] + cierre("la misma", "LA MISMA ESQUINA.", 120, 300, pose="boxeo"))

H["llamar"] = P("Llamar100Dias", "LLAMAR A QUIEN QUIERES", "CADA DÍA · 100 DÍAS", "MINUTOS DE LLAMADA", dict(fmt="num", ini=1, meta=20, sufijo="MIN", etiqueta="LLAMADA"),
    gancho("LLAMAR A ALGUIEN\nQUE QUIERES", "sentadoTriste", "telefono", "MINUTOS DE LLAMADA", objeto="silla", objetoB="corazones", mano="telefono", soloB=True, cara="serio") + [
    ("dia 1", S("telefono", "NO SABES QUÉ DECIR.", "rojo", mano="telefono", cara="serio", dia=1, t=[0, 0])),
    ("te da", S("telefono", "TE DA PENA.", "rojo", mano="telefono", cara="rendido", tiembla=0.8, dia=1, t=[0, 1])),
    ("y cuelgas", S("telefono", "CUELGAS EN 1 MINUTO.", pose2="sentadoTriste", objeto="silla", mano="telefono", cara="rendido", dia=1, t=[1, 1], golpe=9, golpeEn="cuelgas")),
    ("pero al", S("telefono", "OTRA VEZ.", "cian", mano="telefono", cara="serio", dia=2, t=[2, 3])),
    ("dia 7", S("telefono", "LLAMADAS MÁS LARGAS.", "cian", mano="telefono", cara="sonrisa", dia=7, t=[5, 8])),
    ("dia 30", S("telefono", "AHORA TE LLAMAN A TI.", mano="telefono", objeto="corazones", cara="sonrisa", dia=30, t=[15, 15])),
    ("ya no", S("telefono", "YA NO TE DA PENA.", mano="telefono", cara="tranquilo", dia=45, t=[20, 20])),
    ("el dia 60", S("pie", "MENOS SOLO\nQUE NUNCA.", "oro", objeto="amigos+corazones", cara="sonrisa", dia=60, t=[20, 20], **R)),
    ("dia 100", S("telefono", "100 LLAMADAS DE ORO.", mano="telefono", objeto="corazones", cara="sonrisa", meta=True, dia=100, t=[20, 20])),
] + cierre("el mismo", "EL MISMO TELÉFONO.", 1, 20, pose="telefono"))

H["bailar"] = P("Bailar100Dias", "BAILAR 10 MIN", "AL DÍA · 100 DÍAS", "MINUTOS BAILANDO", dict(fmt="num", ini=3, meta=10, sufijo="/10 MIN"),
    gancho("BAILAR 10 MIN\n100 DÍAS", "sentado", "bailar", "MINUTOS BAILANDO", objetoB="notas") + [
    ("dia 1", S("pie", "TE DA VERGÜENZA.", "rojo", cara="rendido", tiembla=0.8, dia=1, t=[0, 0])),
    ("te enredas", S("bailar", "TE ENREDAS\nCON LOS PIES.", "rojo", objeto="notas", cara="esfuerzo", tiembla=1.1, dia=1, t=[1, 2])),
    ("y al", S("bailar", "MINUTO 3: TE SIENTAS.", pose2="sentado", objeto="notas", cara="rendido", dia=1, t=[2, 3], golpe=9, golpeEn="sientas")),
    ("pero al", S("bailar", "OTRA VEZ.", "cian", objeto="notas", cara="serio", dia=2, t=[0, 4])),
    ("dia 7", E("cerebro", "TU ÁNIMO SUBE.", "cian", modo="calma", etiqueta="CEREBRO · DOPAMINA", dia=7)),
    ("dia 30", S("bailar", "SIGUES EL RITMO.", objeto="notas", cara="sonrisa", dia=30, t=[8, 10])),
    ("ya no", S("bailar", "YA NO TE DA\nVERGÜENZA.", objeto="notas", cara="sonrisa", dia=45, t=[10, 10])),
    ("el dia 60", S("bailar", "NADIE TE RECONOCE.", "oro", objeto="notas+amigos", cara="sonrisa", rayos=True, dia=60, t=[10, 10], **R)),
    ("dia 100", S("bailar", "1.000 MINUTOS\nBAILANDO.", objeto="notas", cara="sonrisa", meta=True, dia=100, t=[10, 10])),
] + cierre("la misma", "LA MISMA CANCIÓN.", 3, 10, pose="bailar", objeto="notas"))

H["desayuno"] = P("Desayuno100Dias", "PROTEÍNA AL DESAYUNO", "100 DÍAS", "GRAMOS DE PROTEÍNA", dict(fmt="num", ini=0, meta=30, sufijo="G", etiqueta="PROTEÍNA"),
    gancho("PROTEÍNA EN EL\nDESAYUNO", "encorvado", "fuerza", "GRAMOS DE PROTEÍNA", objeto="pan-dulce", objetoB="huevos") + [
    ("dia 1", S("pie", "NO TIENES TIEMPO.", "rojo", objeto="taza", cara="esfuerzo", tiembla=0.6, dia=1, t=[0, 0])),
    ("no tienes hambre", S("pie", "NO TIENES HAMBRE.", "rojo", objeto="huevos", cara="serio", dia=1, t=[0, 0])),
    ("y a media", S("pie", "MEDIA MAÑANA:\nPAN DULCE.", pose2="encorvado", objeto="pan-dulce", cara="rendido", dia=1, t=[0, 0], golpe=9, golpeEn="comes")),
    ("pero al", S("pie", "OTRA VEZ.", "cian", objeto="huevos", cara="serio", dia=2, t=[10, 20])),
    ("dia 7", E("glucosa", "SIN HAMBRE FEROZ.", "cian", modo="estable", etiqueta="GLUCOSA · ESTABLE", dia=7)),
    ("dia 30", E("cerebro", "MENOS ANTOJOS\nDE DULCE.", modo="calma", etiqueta="ANTOJOS · BAJAN", dia=30)),
    ("ya no", S("pie", "YA NO PICAS.", objeto="pan-no", cara="tranquilo", dia=45, t=[30, 30])),
    ("el dia 60", S("pie", "ENERGÍA SIN CAFÉ.", "oro", pose2="fuerza", objeto="taza-no", cara="sonrisa", rayos=True, dia=60, t=[30, 30], **R)),
    ("dia 100", S("pie", "100 DESAYUNOS.", objeto="huevos", cara="sonrisa", meta=True, dia=100, t=[30, 30])),
] + cierre("el mismo", "EL MISMO SARTÉN.", 0, 30, objeto="huevos"))

H["puente"] = P("Puente100Dias", "50 PUENTES", "AL DÍA · 100 DÍAS", "PUENTES SEGUIDOS", dict(fmt="num", ini=20, meta=50, sufijo="/50"),
    gancho("50 PUENTES DE GLÚTEO\n100 DÍAS", "puenteAbajo", "puenteArriba", "PUENTES SEGUIDOS", objeto="esterilla") + [
    ("dia 1", S("puentes", "TE ARDE LA\nESPALDA BAJA.", "rojo", objeto="esterilla", cara="esfuerzo", tiembla=1, dia=1, t=[0, 8])),
    ("no sientes", E("musculo", "EL GLÚTEO NO\nSE ACTIVA.", "rojo", modo="limite", etiqueta="GLÚTEO · DORMIDO", dia=1)),
    ("y en el", S("puentes", "PUENTE 20: AL SUELO.", pose2="puenteAbajo", objeto="esterilla", cara="rendido", tiembla=1.3, dia=1, t=[18, 20], golpe=9, golpeEn="quedas")),
    ("pero al", S("puentes", "OTRA VEZ.", "cian", objeto="esterilla", cara="esfuerzo", dia=2, t=[0, 10])),
    ("dia 7", E("musculo", "GLÚTEOS DESPIERTOS.", "cian", modo="repara", etiqueta="GLÚTEO · ACTIVO", dia=7)),
    ("dia 30", S("puentes", "50 SIN PARAR.", objeto="esterilla", cara="esfuerzo", rayos=True, dia=30, t=[45, 50])),
    ("ya no", E("columna", "YA NO TE DUELE\nLA ESPALDA.", modo="blindada", etiqueta="ESPALDA BAJA · FUERTE", dia=45)),
    ("el dia 60", S("pie", "LOS PANTALONES TE\nQUEDAN DIFERENTE.", "oro", pose2="fuerza", cara="sonrisa", rayos=True, dia=60, t=[50, 50], **R)),
    ("dia 100", S("puentes", "5.000 PUENTES.", objeto="esterilla", cara="sonrisa", meta=True, dia=100, t=[50, 50])),
] + cierre("el mismo", "EL MISMO TAPETE.", 20, 50, pose="puentes", objeto="esterilla"))

H["vista"] = P("Vista100Dias", "DESCANSAR LA VISTA", "CADA 20 MIN · 100 DÍAS", "DESCANSOS AL DÍA", dict(fmt="num", ini=0, meta=24, sufijo="/DÍA", etiqueta="DESCANSOS"),
    gancho("DESCANSAR LA VISTA\n100 DÍAS", "encorvado", "recto", "DESCANSOS AL DÍA", objeto="silla+pantalla-roja", objetoB="silla+pantalla", caraB="tranquilo") + [
    ("dia 1", S("encorvado", "SE TE OLVIDA.", "rojo", objeto="silla+pantalla", cara="serio", dia=1, t=[0, 0])),
    ("te arden", E("ojo", "TE ARDEN LOS OJOS.", "rojo", modo="mal", etiqueta="OJOS · IRRITADOS", dia=1)),
    ("y en la", S("encorvado", "DE NOCHE: DOLOR\nDE CABEZA.", objeto="silla+pantalla-roja", cara="rendido", tiembla=1.2, dia=1, t=[0, 0], golpe=9, golpeEn="duele")),
    ("pero al", S("recto", "OTRA VEZ.", "cian", objeto="silla+pantalla", cara="serio", dia=2, t=[0, 6])),
    ("dia 7", E("ojo", "OJOS SIN ROJO.", "cian", modo="bien", etiqueta="OJOS · LIMPIOS", dia=7)),
    ("dia 30", S("recto", "MIRAS A LO LEJOS.", objeto="silla+pantalla", cara="tranquilo", dia=30, t=[20, 24])),
    ("ya no", E("cerebro", "YA NO TE DUELE\nLA CABEZA.", modo="calma", etiqueta="CABEZA · SIN DOLOR", dia=45)),
    ("el dia 60", E("ojo", "8 HORAS DE PANTALLA,\nOJOS FRESCOS.", "oro", modo="bien", etiqueta="OJOS · DESCANSADOS", dia=60, **R)),
    ("dia 100", S("recto", "2.000 DESCANSOS.", objeto="silla+pantalla", cara="sonrisa", meta=True, dia=100, t=[24, 24])),
] + cierre("la misma", "LA MISMA PANTALLA.", 0, 24, pose="recto", objeto="silla+pantalla"))

H["siesta"] = P("Siesta100Dias", "SIESTA 20 MIN", "100 DÍAS", "MINUTOS DE SIESTA", dict(fmt="num", ini=0, meta=20, sufijo="/20 MIN", etiqueta="SIESTA"),
    gancho("SIESTA DE 20 MIN\n100 DÍAS", "acostadoCel", "acostado", "MINUTOS DORMIDO", objeto="cama-cel", objetoB="cama+zzz", cara="serio", caraB="tranquilo") + [
    ("dia 1", S("acostado", "NO TE DUERMES.", "rojo", objeto="cama", cara="serio", dia=1, t=[0, 0])),
    ("miras", S("acostadoCel", "MIRAS EL CELULAR.", "rojo", objeto="cama-cel", cara="serio", dia=1, t=[0, 0])),
    ("y te", S("pie", "MÁS CANSADO.", pose2="encorvado", cara="rendido", tiembla=0.8, dia=1, t=[0, 0], golpe=9, golpeEn="cansado")),
    ("pero al", S("acostado", "OTRA VEZ.", "cian", objeto="cama", cara="tranquilo", dia=2, t=[0, 5])),
    ("dia 7", S("acostado", "DORMIDO EN 5 MINUTOS.", "cian", objeto="cama+zzz", cara="tranquilo", dia=7, t=[5, 15])),
    ("dia 30", E("reloj", "20 MINUTOS,\nSIN ALARMA.", hora="3:20 PM", modo="dia", etiqueta="3:20 PM · DESPIERTAS", dia=30)),
    ("ya no", S("acostado", "YA NO MIRAS\nEL CELULAR.", objeto="cama+zzz", cara="tranquilo", dia=45, t=[20, 20])),
    ("el dia 60", E("cerebro", "TU TARDE RINDE\nCOMO MAÑANA.", "oro", modo="calma", etiqueta="CEREBRO · RECARGADO", dia=60, **R)),
    ("dia 100", S("pie", "33 HORAS DE DESCANSO.", pose2="fuerza", cara="sonrisa", meta=True, dia=100, t=[20, 20])),
] + cierre("el mismo", "EL MISMO SOFÁ.", 0, 20, pose="sentadoLee", objeto="sofa"))

H["pesas"] = P("Pesas100Dias", "PESAS 15 MIN", "AL DÍA · 100 DÍAS", "KG POR MANO", dict(fmt="num", ini=5, meta=10, sufijo="KG"),
    gancho("15 MIN DE PESAS\n100 DÍAS", "curlAbajo", "curl", "KG POR MANO", mano="mancuernas", cara="rendido", caraB="esfuerzo") + [
    ("dia 1", S("curl", "PESAN UNA TONELADA.", "rojo", mano="mancuernas", cara="esfuerzo", tiembla=1.3, dia=1, t=[5, 5])),
    ("te tiemblan", E("musculo", "TE TIEMBLAN\nLOS BRAZOS.", "rojo", modo="limite", etiqueta="BÍCEPS · AL LÍMITE", dia=1)),
    ("y en la", S("curl", "REPETICIÓN 8:\nLAS SUELTAS.", pose2="curlAbajo", mano="mancuernas", cara="rendido", tiembla=1.4, dia=1, t=[5, 5], golpe=9, golpeEn="sueltas")),
    ("pero al", S("curl", "OTRA VEZ.", "cian", mano="mancuernas", cara="esfuerzo", dia=2, t=[5, 5])),
    ("dia 7", E("musculo", "MÚSCULOS QUE\nNO CONOCÍAS.", "cian", modo="repara", etiqueta="MÚSCULO · REPARACIÓN", dia=7)),
    ("dia 30", S("curl", "SUBES EL PESO.", mano="mancuernas", cara="esfuerzo", rayos=True, dia=30, t=[7, 8])),
    ("ya no", S("curl", "YA NO TIEMBLAS.", mano="mancuernas", cara="tranquilo", dia=45, t=[8, 8])),
    ("el dia 60", E("musculo", "QUEMAS MÁS AUNQUE\nESTÉS SENTADO.", "oro", modo="repara", etiqueta="METABOLISMO · ACELERADO", dia=60, **R)),
    ("dia 100", S("curl", "EL DOBLE DE FUERZA.", mano="mancuernas", cara="sonrisa", rayos=True, meta=True, dia=100, t=[10, 10])),
] + cierre("las mismas", "LAS MISMAS PESAS.", 5, 10, pose="curl"))

H["guitarra"] = P("Guitarra100Dias", "GUITARRA 15 MIN", "AL DÍA · 100 DÍAS", "MINUTOS TOCANDO", dict(fmt="num", ini=0, meta=15, sufijo="/15 MIN"),
    gancho("15 MIN DE GUITARRA\n100 DÍAS", "sentadoTriste", "rasguear", "MINUTOS TOCANDO", objeto="silla", objetoB="silla+notas", mano="guitarra") + [
    ("dia 1", S("rasguear", "TE DUELEN LOS DEDOS.", "rojo", objeto="silla", mano="guitarra", cara="esfuerzo", tiembla=1, dia=1, t=[0, 1])),
    ("no suena", S("rasguear", "NO SUENA NADA.", "rojo", objeto="silla", mano="guitarra", cara="rendido", dia=1, t=[1, 3])),
    ("y a los", S("guitarra", "MINUTO 5: LA GUARDAS.", pose2="sentadoTriste", objeto="silla", cara="rendido", dia=1, t=[4, 5], golpe=9, golpeEn="guardas")),
    ("pero al", S("rasguear", "OTRA VEZ.", "cian", objeto="silla", mano="guitarra", cara="serio", dia=2, t=[0, 5])),
    ("dia 7", S("rasguear", "TUS PRIMEROS ACORDES.", "cian", objeto="silla+notas", mano="guitarra", cara="sonrisa", dia=7, t=[5, 10])),
    ("dia 30", S("rasguear", "TU PRIMERA CANCIÓN.", objeto="silla+notas", mano="guitarra", cara="sonrisa", rayos=True, dia=30, t=[15, 15])),
    ("ya no", S("rasguear", "YA NO DUELEN\nLOS DEDOS.", objeto="silla+notas", mano="guitarra", cara="tranquilo", dia=45, t=[15, 15])),
    ("el dia 60", E("cerebro", "TOCAS SIN MIRAR\nTUS MANOS.", "oro", modo="calma", etiqueta="CEREBRO · MEMORIA MUSCULAR", dia=60, **R)),
    ("dia 100", S("rasguear", "25 HORAS TOCANDO.", objeto="silla+notas", mano="guitarra", cara="sonrisa", meta=True, dia=100, t=[15, 15])),
] + cierre("la misma", "LA MISMA GUITARRA.", 0, 15, pose="rasguear", objeto="silla"))

H["ordenar"] = P("Ordenar100Dias", "ORDENAR 10 MIN", "AL DÍA · 100 DÍAS", "MINUTOS ORDENANDO", dict(fmt="num", ini=2, meta=10, sufijo="/10 MIN"),
    gancho("10 MIN DE ORDEN\n100 DÍAS", "encorvado", "fuerza", "MINUTOS ORDENANDO", objeto="desorden", objetoB="orden") + [
    ("dia 1", S("pie", "¿POR DÓNDE EMPIEZO?", "rojo", objeto="desorden", cara="serio", dia=1, t=[0, 0])),
    ("todo", S("encorvado", "TODO TE DA FLOJERA.", "rojo", objeto="desorden", cara="rendido", dia=1, t=[0, 1])),
    ("y a los", S("pie", "MINUTO 2: LO DEJAS.", pose2="sentado", objeto="desorden", cara="rendido", dia=1, t=[1, 2], golpe=9, golpeEn="dejas")),
    ("pero al", S("agacharse", "OTRA VEZ.", "cian", objeto="desorden", cara="esfuerzo", dia=2, t=[0, 5])),
    ("dia 7", S("pie", "ESCRITORIO LIMPIO.", "cian", objeto="orden", cara="sonrisa", dia=7, t=[8, 10])),
    ("dia 30", S("pie", "LA CASA SE\nORDENA SOLA.", objeto="orden", cara="tranquilo", dia=30, t=[10, 10])),
    ("ya no", S("pie", "YA NO BUSCAS\nLAS LLAVES.", objeto="orden", cara="sonrisa", dia=45, t=[10, 10])),
    ("el dia 60", E("cerebro", "MENTE LIGERA.", "oro", modo="calma", etiqueta="CEREBRO · SIN RUIDO", dia=60, **R)),
    ("dia 100", S("pie", "1.000 MINUTOS\nDE ORDEN.", objeto="orden", cara="sonrisa", meta=True, dia=100, t=[10, 10])),
] + cierre("la misma", "LA MISMA CASA.", 2, 10, objeto="orden"))

H["equilibrio"] = P("Equilibrio100Dias", "UN PIE 1 MIN", "AL DÍA · 100 DÍAS", "TIEMPO EN UN PIE", dict(fmt="seg", ini=10, meta=60, sufijo="/1:00"),
    gancho("1 MINUTO EN UN PIE\n100 DÍAS", "pared", "unPie", "EN UN PIE", objeto="pared", caraB="tranquilo") + [
    ("dia 1", S("unPie", "TE TAMBALEAS.", "rojo", cara="esfuerzo", tiembla=1.6, dia=1, t=[0, 5])),
    ("buscas", S("pared", "BUSCAS LA PARED.", "rojo", objeto="pared", cara="esfuerzo", dia=1, t=[5, 8])),
    ("y a los", S("unPie", "10 SEGUNDOS:\nOTRO PIE.", pose2="pie", cara="rendido", tiembla=1.4, dia=1, t=[8, 10], golpe=9, golpeEn="pones")),
    ("pero al", S("unPie", "OTRA VEZ.", "cian", cara="esfuerzo", tiembla=0.8, dia=2, t=[0, 15])),
    ("dia 7", E("musculo", "TOBILLOS FIRMES.", "cian", modo="repara", etiqueta="TOBILLOS · ESTABILIDAD", dia=7)),
    ("dia 30", S("unPie", "EL MINUTO COMPLETO.", cara="serio", dia=30, t=[50, 60])),
    ("ya no", S("unPie", "YA NO BUSCAS\nLA PARED.", objeto="pared", cara="tranquilo", dia=45, t=[60, 60])),
    ("el dia 60", S("unPie", "CON LOS OJOS\nCERRADOS.", "oro", cara="tranquilo", rayos=True, dia=60, t=[60, 60], **R)),
    ("dia 100", S("unPie", "EQUILIBRIO DE ACERO.", cara="sonrisa", meta=True, dia=100, t=[60, 60])),
] + cierre("el mismo", "EL MISMO PIE.", 10, 60, pose="unPie"))

H["despertar"] = P("Despertar100Dias", "SIN CELULAR AL DESPERTAR", "1 HORA · 100 DÍAS", "MINUTOS SIN CELULAR", dict(fmt="num", ini=0, meta=60, sufijo="/60 MIN", etiqueta="SIN CEL"),
    gancho("SIN CELULAR\nAL DESPERTAR", "acostadoCel", "fuerza", "MINUTOS SIN CELULAR", objeto="cama-cel", objetoB="idea", cara="serio") + [
    ("dia 1", S("acostadoCel", "LO BUSCAS SIN\nABRIR LOS OJOS.", "rojo", objeto="cama-cel", cara="serio", dia=1, t=[0, 0])),
    ("te sientes", E("cerebro", "ANSIEDAD.", "rojo", modo="antojo", etiqueta="CEREBRO · ANSIEDAD", dia=1)),
    ("y a los", S("acostadoCel", "MINUTO 10: MENSAJES.", objeto="cama-cel", cara="rendido", tiembla=1, dia=1, t=[10, 10], golpe=9, golpeEn="revisando")),
    ("pero al", S("acostado", "OTRA VEZ.", "cian", objeto="cama", cara="serio", dia=2, t=[0, 20])),
    ("dia 7", E("cerebro", "MAÑANAS TRANQUILAS.", "cian", modo="calma", etiqueta="CEREBRO · CALMA", dia=7)),
    ("dia 30", S("sentadoCome", "DESAYUNAS SIN PANTALLA.", objeto="silla+huevos", cara="tranquilo", dia=30, t=[40, 60])),
    ("ya no", S("pie", "YA NO LO BUSCAS.", objeto="celular-no", cara="tranquilo", dia=45, t=[60, 60])),
    ("el dia 60", S("pie", "TUS MEJORES IDEAS\nANTES DE LAS 8.", "oro", objeto="idea", cara="sonrisa", rayos=True, dia=60, t=[60, 60], **R)),
    ("dia 100", S("pie", "100 HORAS\nRECUPERADAS.", pose2="fuerza", cara="sonrisa", meta=True, dia=100, t=[60, 60])),
] + cierre("el mismo", "EL MISMO DESPERTADOR.", 0, 60, pose="acostado", objeto="cama"))


# --- subtítulos: "2" "000" -> "2.000", "10:00" "p.m." -> "10 PM", "1" "t." -> "1 TONELADA" ---
CAMBIOS = {"t.": "tonelada.", "cm.": "centímetro.", "p.m.": "PM", "a.m.": "AM"}


def limpiar(h):
    p = RAIZ / f"src/Cuerpo100/{h}-voz.json"
    g = json.load(open(p))
    out = []
    for w in g.get("palabras", []):
        t = w["w"]
        if out and re.fullmatch(r"\d{3}[.,:]?", t) and re.fullmatch(r"\d+", out[-1]["w"]):
            out[-1]["w"] += "." + t
            continue
        t = CAMBIOS.get(t, re.sub(r"^(\d+):00$", r"\1", t))
        out.append(dict(w, w=t))
    g["palabras"] = out
    json.dump(g, open(p, "w"), ensure_ascii=False, indent=1)


def registro():
    hechos = [h for h in H if (RAIZ / f"src/Cuerpo100/{h}-voz.json").exists()]
    var = lambda h: "g_" + h.replace("-", "_")
    lineas = ["// Generado por scripts/cuerpo/febrero.py: videos de la serie de febrero (formato PRO)."]
    lineas += [f'import {var(h)} from "./{h}-voz.json";' for h in hechos]
    lineas += ["", "export const SERIE_FEBRERO = ["]
    lineas += [f'  {{ id: "{H[h]["id"]}", slug: "{h}-voz", guion: {var(h)} }},' for h in hechos]
    lineas += ["];", ""]
    (RAIZ / "src/Cuerpo100/serieFebrero.ts").write_text("\n".join(lineas))
    return hechos


if __name__ == "__main__":
    serie.H = H
    for h in sys.argv[1:] or list(H):
        serie.construir(h)
        limpiar(h)
    print("registrados:", ", ".join(H[h]["id"] for h in registro()))
