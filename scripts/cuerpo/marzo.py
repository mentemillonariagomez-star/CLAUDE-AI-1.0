"""Tomas de la serie de marzo (20 hábitos, formato PRO) de 100 Días Después.

Uso: python3 scripts/cuerpo/marzo.py [habito ...]   (sin argumentos: todos)
Formato PRO: gancho "DÍA 1 vs DÍA 100", candado del día 60, subtítulos palabra a palabra,
barra de progreso, flash en cada corte, revelación del día 60 y llamada a comentar.
Usa las piezas de serie.py y regenera src/Cuerpo100/serieMarzo.ts.
"""
import json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import serie
from serie import E, S, RAIZ

serie.NUM.update({"siete": "7", "ocho": "8", "seis": "6", "veinte": "20", "comentas": "comenta"})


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

H["gratitud"] = P("Gratitud100Dias", "3 GRACIAS CADA NOCHE", "100 DÍAS", "COSAS BUENAS AL DÍA", dict(fmt="num", ini=0, meta=3, sufijo="/3"),
    gancho("3 GRACIAS CADA NOCHE\n100 DÍAS", "sentadoTriste", "sentadoLee", "COSAS BUENAS AL DÍA", objeto="sofa", objetoB="sofa+corazones", caraB="sonrisa") + [
    ("dia 1", S("sentadoLee", "NO SE TE OCURRE NADA.", "rojo", objeto="sofa+cuaderno-blanco", cara="serio", dia=1, t=[0, 0])),
    ("te sientes", S("sentadoLee", "TE SIENTES RIDÍCULO.", "rojo", objeto="sofa+cuaderno-blanco", cara="rendido", tiembla=0.6, dia=1, t=[0, 1])),
    ("y a la", S("sentadoLee", "LÍNEA 2: LO CIERRAS.", pose2="sentadoTriste", objeto="sofa", cara="rendido", dia=1, t=[1, 1], golpe=9, golpeEn="cierras")),
    ("pero al", S("sentadoLee", "OTRA VEZ.", "cian", objeto="sofa+cuaderno", cara="serio", dia=2, t=[0, 3])),
    ("dia 7", E("cerebro", "VES LO BUENO\nDE TU DÍA.", "cian", modo="calma", etiqueta="CEREBRO · ATENCIÓN", dia=7)),
    ("dia 30", S("acostado", "TE DUERMES\nMÁS TRANQUILO.", objeto="cama+zzz", cara="tranquilo", dia=30, t=[3, 3])),
    ("ya no", S("sentadoLee", "YA NO TE CUESTA.", objeto="sofa+cuaderno", cara="sonrisa", dia=45, t=[3, 3])),
    ("el dia 60", E("cerebro", "TU MENTE BUSCA\nLO BUENO PRIMERO.", "oro", modo="calma", etiqueta="CEREBRO · OPTIMISMO", dia=60, **R)),
    ("dia 100", S("sentadoLee", "300 COSAS BUENAS.", objeto="sofa+cuaderno+corazones", cara="sonrisa", meta=True, dia=100, t=[3, 3])),
] + cierre("el mismo", "EL MISMO CUADERNO.", 0, 3, pose="sentadoLee", objeto="sofa+cuaderno"))

H["escaladores"] = P("Escaladores100Dias", "ESCALADORES 2 MIN", "AL DÍA · 100 DÍAS", "TIEMPO SIN PARAR", dict(fmt="seg", ini=20, meta=120, sufijo="/2:00"),
    gancho("2 MIN DE ESCALADORES\n100 DÍAS", "suelo", "escaladores", "TIEMPO SIN PARAR", objeto="esterilla") + [
    ("dia 1", E("musculo", "TE ARDEN LOS HOMBROS.", "rojo", modo="limite", etiqueta="HOMBROS · AL LÍMITE", dia=1)),
    ("se te sube", S("caderaArriba", "LA CADERA SE SUBE.", "rojo", objeto="esterilla", cara="esfuerzo", tiembla=1.2, dia=1, t=[10, 15])),
    ("y a los", S("escaladores", "20 SEGUNDOS:\nAL SUELO.", pose2="suelo", objeto="esterilla", cara="rendido", dia=1, t=[18, 20], golpe=9, golpeEn="caes")),
    ("pero al", S("escaladores", "OTRA VEZ.", "cian", objeto="esterilla", cara="esfuerzo", dia=2, t=[0, 30])),
    ("dia 7", E("musculo", "ABDOMEN MÁS FIRME.", "cian", modo="repara", etiqueta="ABDOMEN · CORE", dia=7)),
    ("dia 30", S("escaladores", "2 MINUTOS COMPLETOS.", objeto="esterilla", cara="esfuerzo", rayos=True, dia=30, t=[100, 120])),
    ("ya no", S("escaladores", "YA NO CAES.", objeto="esterilla", cara="tranquilo", dia=45, t=[120, 120])),
    ("el dia 60", E("escaleras", "ESCALERAS SIN\nPERDER EL AIRE.", "oro", etiqueta="PULMONES · MÁS AIRE", dia=60, **R)),
    ("dia 100", S("escaladores", "200 MINUTOS.", objeto="esterilla", cara="sonrisa", meta=True, dia=100, t=[120, 120])),
] + cierre("el mismo", "EL MISMO SUELO.", 20, 120, pose="escaladores", objeto="esterilla"))

H["hilo"] = P("Hilo100Dias", "HILO DENTAL", "CADA NOCHE · 100 DÍAS", "NOCHES CON HILO", dict(fmt="num", ini=0, meta=100, etiqueta="NOCHES"),
    gancho("HILO DENTAL\n100 DÍAS", "pie", "hilo", "NOCHES SEGUIDAS", objeto="espejo", mano="hilo", soloB=True, cara="rendido", caraB="sonrisa") + [
    ("dia 1", S("hilo", "NO SABES CÓMO USARLO.", "rojo", objeto="espejo", mano="hilo", cara="serio", tiembla=0.6, dia=1, t=[1, 1])),
    ("te sangran", S("pie", "TE SANGRAN\nLAS ENCÍAS.", "rojo", objeto="diente-sangra", cara="esfuerzo", dia=1, t=[1, 1])),
    ("y a la", S("hilo", "A LA MITAD: LO DEJAS.", pose2="encorvado", objeto="espejo", cara="rendido", dia=1, t=[1, 1], golpe=9, golpeEn="dejas")),
    ("pero al", S("hilo", "OTRA VEZ.", "cian", objeto="espejo", mano="hilo", cara="serio", dia=2, t=[2, 2])),
    ("dia 7", S("pie", "LAS ENCÍAS DEJAN\nDE SANGRAR.", "cian", objeto="diente", cara="sonrisa", dia=7, t=[7, 7])),
    ("dia 30", E("reloj", "2 MINUTOS Y LISTO.", hora="10:00 PM", modo="noche", etiqueta="10:00 PM · HILO DENTAL", dia=30)),
    ("ya no", S("hilo", "YA NO SE TE OLVIDA.", objeto="espejo", mano="hilo", cara="tranquilo", dia=45, t=[45, 45])),
    ("el dia 60", S("pie", "TU DENTISTA NOTA\nLA DIFERENCIA.", "oro", pose2="fuerza", objeto="diente", cara="sonrisa", rayos=True, dia=60, t=[60, 60], **R)),
    ("dia 100", S("hilo", "100 NOCHES\nCUIDANDO TU BOCA.", objeto="espejo", mano="hilo", cara="sonrisa", meta=True, dia=100, t=[100, 100])),
] + cierre("el mismo", "EL MISMO ESPEJO.", 0, 100, pose="hilo", objeto="espejo"))

H["talones"] = P("Talones100Dias", "50 ELEVACIONES DE TALÓN", "AL DÍA · 100 DÍAS", "ELEVACIONES SEGUIDAS", dict(fmt="num", ini=30, meta=50, sufijo="/50"),
    gancho("50 ELEVACIONES DE TALÓN\n100 DÍAS", "pared", "talones", "ELEVACIONES SEGUIDAS", objeto="pared") + [
    ("dia 1", S("talones", "PIERDES EL EQUILIBRIO.", "rojo", cara="esfuerzo", tiembla=1.6, dia=1, t=[0, 8])),
    ("te arden", E("musculo", "ARDEN LAS PANTORRILLAS.", "rojo", modo="limite", etiqueta="PANTORRILLAS · ÁCIDO", dia=1)),
    ("y en la", S("talones", "LA 30: TE DETIENES.", pose2="encorvado", cara="rendido", tiembla=1.2, dia=1, t=[28, 30], golpe=9, golpeEn="detienes")),
    ("pero al", S("talones", "OTRA VEZ.", "cian", cara="esfuerzo", dia=2, t=[0, 20])),
    ("dia 7", E("musculo", "TOBILLOS FIRMES.", "cian", modo="repara", etiqueta="TOBILLOS · ESTABILIDAD", dia=7)),
    ("dia 30", S("talones", "50 SIN PARAR.", cara="esfuerzo", rayos=True, dia=30, t=[45, 50])),
    ("ya no", S("talones", "YA NO PIERDES\nEL EQUILIBRIO.", cara="tranquilo", dia=45, t=[50, 50])),
    ("el dia 60", E("escaleras", "ESCALERAS\nDE 2 EN 2.", "oro", etiqueta="PIERNAS · IMPULSO", dia=60, **R)),
    ("dia 100", S("talones", "5.000 ELEVACIONES.", cara="sonrisa", meta=True, dia=100, t=[50, 50])),
] + cierre("los mismos", "LOS MISMOS TENIS.", 30, 50, pose="talones"))

H["cantar"] = P("Cantar100Dias", "CANTAR 10 MIN", "AL DÍA · 100 DÍAS", "MINUTOS CANTANDO", dict(fmt="num", ini=2, meta=10, sufijo="/10 MIN"),
    gancho("CANTAR 10 MIN\n100 DÍAS", "pie", "cantar", "MINUTOS CANTANDO", objetoB="notas", mano="microfono", soloB=True, cara="rendido", caraB="sonrisa") + [
    ("dia 1", S("pie", "TE DA PENA QUE\nTE ESCUCHEN.", "rojo", objeto="gente-seria", cara="rendido", tiembla=0.6, dia=1, t=[0, 0])),
    ("se te va", S("cantar", "SE TE VA LA VOZ.", "rojo", mano="microfono", cara="esfuerzo", tiembla=1.2, dia=1, t=[1, 1])),
    ("y al", S("cantar", "MINUTO 2: TE CALLAS.", pose2="encorvado", mano="microfono", cara="rendido", dia=1, t=[2, 2], golpe=9, golpeEn="callas")),
    ("pero al", S("cantar", "OTRA VEZ.", "cian", mano="microfono", objeto="notas", cara="serio", dia=2, t=[0, 4])),
    ("dia 7", E("organo", "RESPIRAS MÁS\nPROFUNDO.", "cian", organo="pulmones", modo="bien", etiqueta="PULMONES · CAPACIDAD", dia=7)),
    ("dia 30", S("cantar", "NOTAS QUE ANTES\nNO ALCANZABAS.", mano="microfono", objeto="notas", cara="sonrisa", rayos=True, dia=30, t=[8, 10])),
    ("ya no", S("cantar", "YA NO TE DA PENA.", mano="microfono", objeto="notas+gente-sonrie", cara="sonrisa", dia=45, t=[10, 10])),
    ("el dia 60", E("cerebro", "TU ESTRÉS BAJA\nAL CANTAR.", "oro", modo="calma", etiqueta="CEREBRO · CERO ESTRÉS", dia=60, **R)),
    ("dia 100", S("cantar", "1.000 MINUTOS\nCANTANDO.", mano="microfono", objeto="notas", cara="sonrisa", meta=True, dia=100, t=[10, 10])),
] + cierre("la misma", "LA MISMA DUCHA.", 2, 10, pose="cantar", objeto="ducha"))

H["te"] = P("TeVerde100Dias", "TÉ VERDE", "CADA DÍA · 100 DÍAS", "TAZAS DE TÉ", dict(fmt="num", ini=0, meta=100, etiqueta="TAZAS"),
    gancho("TÉ VERDE CADA DÍA\n100 DÍAS", "encorvado", "fuerza", "TAZAS DE TÉ", objeto="te-azucar", objetoB="te") + [
    ("dia 1", E("paladar", "TE SABE AMARGO.", "rojo", etiqueta="PALADAR · AMARGO", dia=1)),
    ("extranas", S("pie", "EXTRAÑAS EL AZÚCAR.", "rojo", objeto="te-azucar", cara="esfuerzo", dia=1, t=[1, 1])),
    ("y a medio", S("pie", "A MEDIO VASO:\nLO TIRAS.", pose2="encorvado", objeto="te", cara="rendido", dia=1, t=[1, 1], golpe=9, golpeEn="tiras")),
    ("pero al", S("sentadoCome", "OTRA VEZ.", "cian", objeto="silla+te", cara="serio", dia=2, t=[2, 2])),
    ("dia 7", E("paladar", "TE ACOSTUMBRAS\nAL SABOR.", "cian", etiqueta="PALADAR · SE ADAPTA", dia=7)),
    ("dia 30", E("reloj", "TARDES SIN BAJÓN.", hora="4:00 PM", modo="dia", etiqueta="4:00 PM · CON ENERGÍA", dia=30)),
    ("ya no", S("pie", "YA NO LE PONES\nAZÚCAR.", objeto="azucar-no", cara="tranquilo", dia=45, t=[45, 45])),
    ("el dia 60", E("organo", "DIGESTIÓN\nMÁS LIGERA.", "oro", organo="estomago", modo="bien", etiqueta="ESTÓMAGO · LIGERO", dia=60, **R)),
    ("dia 100", S("sentadoCome", "100 TAZAS DE TÉ.", objeto="silla+te", cara="sonrisa", meta=True, dia=100, t=[100, 100])),
] + cierre("la misma", "LA MISMA TAZA.", 0, 100, objeto="te"))

H["ajedrez"] = P("Ajedrez100Dias", "AJEDREZ 10 MIN", "AL DÍA · 100 DÍAS", "JUGADAS POR PARTIDA", dict(fmt="num", ini=5, meta=40, etiqueta="JUGADAS"),
    gancho("AJEDREZ 10 MIN\n100 DÍAS", "sentadoTriste", "sentadoCome", "JUGADAS POR PARTIDA", objeto="silla+ajedrez-cae", objetoB="silla+ajedrez", caraB="serio") + [
    ("dia 1", S("sentadoCome", "¿CÓMO SE MUEVE\nEL CABALLO?", "rojo", objeto="silla+ajedrez", cara="serio", dia=1, t=[0, 0])),
    ("pierdes", S("sentadoCome", "PIERDES EN 5 JUGADAS.", "rojo", objeto="silla+ajedrez", cara="esfuerzo", tiembla=0.6, dia=1, t=[3, 5])),
    ("y tiras", S("sentadoCome", "TIRAS EL REY.", pose2="sentadoTriste", objeto="silla+ajedrez-cae", cara="rendido", dia=1, t=[5, 5], golpe=9, golpeEn="rey")),
    ("pero al", S("sentadoCome", "OTRA VEZ.", "cian", objeto="silla+ajedrez", cara="serio", dia=2, t=[5, 8])),
    ("dia 7", E("cerebro", "VES 2 JUGADAS\nADELANTE.", "cian", modo="calma", etiqueta="CEREBRO · ESTRATEGIA", dia=7)),
    ("dia 30", S("sentadoCome", "TU PRIMERA VICTORIA.", pose2="fuerza", objeto="silla+ajedrez", cara="sonrisa", rayos=True, dia=30, t=[20, 25])),
    ("ya no", S("sentadoCome", "YA NO PIERDES\nEN 5 JUGADAS.", objeto="silla+ajedrez", cara="tranquilo", dia=45, t=[30, 30])),
    ("el dia 60", E("cerebro", "CONCENTRACIÓN\nAL DOBLE.", "oro", modo="calma", etiqueta="CEREBRO · ENFOQUE x2", dia=60, **R)),
    ("dia 100", S("sentadoCome", "1.000 MINUTOS\nPENSANDO.", objeto="silla+ajedrez", cara="sonrisa", meta=True, dia=100, t=[40, 40])),
] + cierre("el mismo", "EL MISMO TABLERO.", 5, 40, pose="sentadoCome", objeto="silla+ajedrez"))

H["levantarte"] = P("Levantarte100Dias", "LEVANTARTE CADA HORA", "100 DÍAS", "PAUSAS AL DÍA", dict(fmt="num", ini=0, meta=8, sufijo="/8", etiqueta="PAUSAS"),
    gancho("LEVANTARTE CADA HORA\n100 DÍAS", "encorvado", "fuerza", "PAUSAS AL DÍA", objeto="silla+pantalla-roja", objetoB="silla+pantalla") + [
    ("dia 1", S("encorvado", "SE TE OLVIDA.", "rojo", objeto="silla+pantalla", cara="serio", dia=1, t=[0, 0])),
    ("te duele", E("musculo", "TE DUELE LA ESPALDA.", "rojo", modo="limite", etiqueta="ESPALDA · RÍGIDA", dia=1)),
    ("y a las", S("encorvado", "5 HORAS SENTADO.", pose2="sentadoTriste", objeto="silla+pantalla-roja", cara="rendido", tiembla=1, dia=1, t=[0, 0], golpe=9, golpeEn="sigues")),
    ("pero al", S("recto", "OTRA VEZ.", "cian", pose2="pie", objeto="silla+pantalla", cara="serio", dia=2, t=[1, 1])),
    ("dia 7", E("columna", "LA ESPALDA DEJA\nDE QUEJARSE.", "cian", modo="blindada", etiqueta="COLUMNA · ALIVIO", dia=7)),
    ("dia 30", S("camina", "SIN ALARMA.", cara="tranquilo", dia=30, t=[8, 8])),
    ("ya no", S("pie", "YA NO PASAS\nHORAS SENTADO.", objeto="silla", cara="sonrisa", dia=45, t=[8, 8])),
    ("el dia 60", E("musculo", "PIERNAS QUE YA\nNO SE HINCHAN.", "oro", modo="repara", etiqueta="CIRCULACIÓN · ACTIVA", dia=60, **R)),
    ("dia 100", S("camina", "800 PAUSAS.", cara="sonrisa", meta=True, dia=100, t=[8, 8])),
] + cierre("la misma", "LA MISMA SILLA.", 0, 8, objeto="silla"))

H["estudiar"] = P("Estudiar100Dias", "ESTUDIAR SIN CELULAR", "25 MIN · 100 DÍAS", "MINUTOS ENFOCADO", dict(fmt="num", ini=10, meta=25, sufijo="/25 MIN"),
    gancho("ESTUDIAR 25 MIN\nSIN CELULAR", "sentadoTriste", "sentadoLee", "MINUTOS ENFOCADO", objeto="silla+libro-cel", objetoB="silla+libro") + [
    ("dia 1", S("sentadoLee", "MIRAS EL CELULAR\nCADA 2 MINUTOS.", "rojo", objeto="silla+libro-cel", cara="serio", dia=1, t=[2, 4])),
    ("no entiendes", E("cerebro", "NO ENTIENDES NADA.", "rojo", modo="antojo", etiqueta="CEREBRO · DISPERSO", dia=1)),
    ("y a los", S("sentadoLee", "MINUTO 10: LO DEJAS.", pose2="sentadoTriste", objeto="silla+libro", cara="rendido", dia=1, t=[8, 10], golpe=9, golpeEn="dejas")),
    ("pero al", S("sentadoLee", "OTRA VEZ.", "cian", objeto="silla+libro", cara="serio", dia=2, t=[0, 12])),
    ("dia 7", S("sentadoLee", "25 MINUTOS COMPLETOS.", "cian", objeto="silla+libro", cara="serio", rayos=True, dia=7, t=[20, 25])),
    ("dia 30", E("cerebro", "RECUERDAS LO DE\nLA SEMANA PASADA.", modo="calma", etiqueta="CEREBRO · MEMORIA", dia=30)),
    ("ya no", S("pie", "YA NO MIRAS\nEL CELULAR.", objeto="celular-no", cara="tranquilo", dia=45, t=[25, 25])),
    ("el dia 60", E("cerebro", "APRENDES EN LA\nMITAD DEL TIEMPO.", "oro", modo="calma", etiqueta="CEREBRO · ENFOQUE", dia=60, **R)),
    ("dia 100", S("sentadoLee", "40 HORAS ENFOCADO.", objeto="silla+libro", cara="sonrisa", meta=True, dia=100, t=[25, 25])),
] + cierre("el mismo", "EL MISMO ESCRITORIO.", 10, 25, pose="sentadoLee", objeto="silla+libro"))

H["lateral"] = P("PlanchaLateral100Dias", "PLANCHA LATERAL", "1 MIN · 100 DÍAS", "TIEMPO AGUANTANDO", dict(fmt="seg", ini=15, meta=60, sufijo="/1:00"),
    gancho("PLANCHA LATERAL\n1 MIN · 100 DÍAS", "lateralCae", "lateral", "TIEMPO AGUANTANDO", objeto="esterilla") + [
    ("dia 1", S("lateral", "TE TIEMBLA TODO.", "rojo", objeto="esterilla", cara="esfuerzo", tiembla=1.6, dia=1, t=[0, 8])),
    ("se te cae", S("lateral", "SE CAE LA CADERA.", "rojo", pose2="lateralCae", objeto="esterilla", cara="esfuerzo", tiembla=1.2, dia=1, t=[8, 12])),
    ("y a los", S("lateral", "15 SEGUNDOS:\nAL SUELO.", pose2="suelo", objeto="esterilla", cara="rendido", dia=1, t=[14, 15], golpe=9, golpeEn="tocas")),
    ("pero al", S("lateral", "OTRA VEZ.", "cian", objeto="esterilla", cara="esfuerzo", tiembla=0.8, dia=2, t=[0, 20])),
    ("dia 7", E("musculo", "CINTURA MÁS FIRME.", "cian", modo="repara", etiqueta="OBLICUOS · ACTIVOS", dia=7)),
    ("dia 30", S("lateral", "EL MINUTO COMPLETO.", objeto="esterilla", cara="serio", rayos=True, dia=30, t=[50, 60])),
    ("ya no", S("lateral", "YA NO SE CAE\nLA CADERA.", objeto="esterilla", cara="tranquilo", dia=45, t=[60, 60])),
    ("el dia 60", E("columna", "ADIÓS DOLOR DE\nESPALDA BAJA.", "oro", modo="blindada", etiqueta="ESPALDA BAJA · FUERTE", dia=60, **R)),
    ("dia 100", S("lateral", "100 MINUTOS.", objeto="esterilla", cara="sonrisa", meta=True, dia=100, t=[60, 60])),
] + cierre("el mismo", "EL MISMO TAPETE.", 15, 60, pose="lateral", objeto="esterilla"))

H["cocinar"] = P("Cocinar100Dias", "COCINAR TU COMIDA", "100 DÍAS", "PLATOS QUE DOMINAS", dict(fmt="num", ini=0, meta=20, etiqueta="PLATOS"),
    gancho("COCINAR TU COMIDA\n100 DÍAS", "encorvado", "fuerza", "PLATOS QUE DOMINAS", objeto="hamburguesa", objetoB="estufa") + [
    ("dia 1", S("pie", "¿QUÉ COCINO?", "rojo", objeto="estufa", cara="serio", dia=1, t=[0, 0])),
    ("se te quema", S("pie", "SE QUEMA EL ARROZ.", "rojo", objeto="estufa-humo", cara="esfuerzo", tiembla=1, dia=1, t=[0, 0])),
    ("y terminas", S("pie", "PIDES COMIDA RÁPIDA.", pose2="encorvado", objeto="hamburguesa", cara="rendido", dia=1, t=[0, 0], golpe=9, golpeEn="pidiendo")),
    ("pero al", S("pie", "OTRA VEZ.", "cian", objeto="estufa", cara="serio", dia=2, t=[1, 1])),
    ("dia 7", S("pie", "3 PLATOS SIN RECETA.", "cian", objeto="estufa", cara="sonrisa", rayos=True, dia=7, t=[3, 3])),
    ("dia 30", S("pie", "GASTAS LA MITAD.", objeto="alcancia", cara="sonrisa", dia=30, t=[10, 10])),
    ("ya no", S("pie", "YA NO PIDES\nA DOMICILIO.", objeto="hamburguesa-no", cara="tranquilo", dia=45, t=[15, 15])),
    ("el dia 60", S("pie", "LA ROPA TE\nQUEDA FLOJA.", "oro", pose2="fuerza", cara="sonrisa", rayos=True, dia=60, t=[18, 18], **R)),
    ("dia 100", S("sentadoCome", "100 COMIDAS\nHECHAS POR TI.", objeto="silla+ensalada", cara="sonrisa", meta=True, dia=100, t=[20, 20])),
] + cierre("la misma", "LA MISMA COCINA.", 0, 20, objeto="estufa"))

H["horario"] = P("Horario100Dias", "DORMIR A LA MISMA HORA", "100 DÍAS", "HORAS DE SUEÑO", dict(fmt="num", ini=5, meta=8, sufijo=" H", etiqueta="SUEÑO"),
    gancho("DORMIR A LA MISMA HORA\n100 DÍAS", "acostadoCel", "acostado", "HORAS DE SUEÑO", objeto="cama-1", objetoB="cama-zzz", cara="serio", caraB="tranquilo") + [
    ("dia 1", S("acostado", "NO TIENES SUEÑO.", "rojo", objeto="cama", cara="serio", dia=1, t=[5, 5])),
    ("das vueltas", S("acostado", "DAS VUELTAS.", "rojo", objeto="cama", cara="esfuerzo", tiembla=1.4, dia=1, t=[5, 5])),
    ("y a la", S("acostadoCel", "1 AM: DESPIERTO.", objeto="cama-1", cara="rendido", dia=1, t=[5, 5], golpe=9, golpeEn="sigues")),
    ("pero al", S("acostado", "OTRA VEZ.", "cian", objeto="cama", cara="tranquilo", dia=2, t=[6, 6])),
    ("dia 7", E("reloj", "SUEÑO A LA\nMISMA HORA.", "cian", hora="10:30 PM", modo="noche", etiqueta="10:30 PM · CADA NOCHE", dia=7)),
    ("dia 30", S("pie", "DESPIERTAS ANTES\nQUE LA ALARMA.", objeto="despertador-5", cara="sonrisa", dia=30, t=[7, 7])),
    ("ya no", S("acostado", "YA NO DAS VUELTAS.", objeto="cama+zzz", cara="tranquilo", dia=45, t=[8, 8])),
    ("el dia 60", E("cerebro", "ENERGÍA ESTABLE\nTODO EL DÍA.", "oro", modo="calma", etiqueta="RELOJ INTERNO · AJUSTADO", dia=60, **R)),
    ("dia 100", S("pie", "100 NOCHES\nEN HORARIO.", pose2="fuerza", cara="sonrisa", meta=True, dia=100, t=[8, 8])),
] + cierre("la misma", "LA MISMA ALMOHADA.", 5, 8, pose="acostado", objeto="cama"))

H["sonreir"] = P("Sonreir100Dias", "SONREÍRLE A ALGUIEN", "CADA DÍA · 100 DÍAS", "SONRISAS REGALADAS", dict(fmt="num", ini=0, meta=100, etiqueta="SONRISAS"),
    gancho("SONREÍRLE A ALGUIEN\n100 DÍAS", "pie", "sonreir", "SONRISAS REGALADAS", objeto="gente-seria", objetoB="gente-sonrie", cara="serio", caraB="sonrisa") + [
    ("dia 1", S("pie", "TE SIENTES RARO.", "rojo", cara="esfuerzo", tiembla=0.7, dia=1, t=[0, 0])),
    ("nadie", S("sonreir", "NADIE TE DEVUELVE\nLA SONRISA.", "rojo", objeto="gente-seria", cara="sonrisa", dia=1, t=[1, 1])),
    ("y a la", S("sonreir", "PERSONA 3:\nTE RINDES.", pose2="encorvado", objeto="gente-seria", cara="rendido", dia=1, t=[3, 3], golpe=9, golpeEn="rindes")),
    ("pero al", S("sonreir", "OTRA VEZ.", "cian", cara="sonrisa", dia=2, t=[3, 4])),
    ("dia 7", S("pie", "TE SALUDAN PRIMERO.", "cian", objeto="gente-sonrie", cara="sonrisa", dia=7, t=[7, 7])),
    ("dia 30", S("sonreir", "SONRÍES SIN PENSARLO.", objeto="corazones", cara="sonrisa", dia=30, t=[30, 30])),
    ("ya no", S("pie", "YA NO TE SIENTES RARO.", cara="tranquilo", dia=45, t=[45, 45])),
    ("el dia 60", E("cerebro", "BUEN HUMOR AUNQUE\nEL DÍA VAYA MAL.", "oro", modo="calma", etiqueta="CEREBRO · SEROTONINA", dia=60, **R)),
    ("dia 100", S("sonreir", "100 SONRISAS\nREGALADAS.", objeto="gente-sonrie+corazones", cara="sonrisa", meta=True, dia=100, t=[100, 100])),
] + cierre("la misma", "LA MISMA CALLE.", 0, 100, pose="sonreir"))

H["rodillas"] = P("Rodillas100Dias", "RODILLAS AL PECHO", "2 MIN · 100 DÍAS", "TIEMPO SIN PARAR", dict(fmt="seg", ini=60, meta=120, sufijo="/2:00"),
    gancho("RODILLAS AL PECHO\n2 MIN · 100 DÍAS", "caido", "rodillas", "TIEMPO SIN PARAR") + [
    ("dia 1", S("rodillas", "TE FALTA EL AIRE.", "rojo", cara="esfuerzo", tiembla=1, dia=1, t=[0, 20])),
    ("se te bajan", S("camina", "SE TE BAJAN\nLAS RODILLAS.", "rojo", cara="esfuerzo", tiembla=0.8, dia=1, t=[30, 50])),
    ("y al", S("rodillas", "MINUTO 1:\nTE DETIENES.", pose2="caido", cara="rendido", dia=1, t=[55, 60], golpe=9, golpeEn="detienes")),
    ("pero al", S("rodillas", "OTRA VEZ.", "cian", cara="esfuerzo", dia=2, t=[0, 30])),
    ("dia 7", E("corazon", "EL CORAZÓN SE\nCALMA RÁPIDO.", "cian", modo="fuerte", etiqueta="CORAZÓN · RECUPERACIÓN", dia=7)),
    ("dia 30", S("rodillas", "2 MINUTOS SIN PARAR.", cara="esfuerzo", rayos=True, dia=30, t=[110, 120])),
    ("ya no", S("rodillas", "YA NO TE DETIENES.", cara="tranquilo", dia=45, t=[120, 120])),
    ("el dia 60", S("corre", "ALCANZAS EL\nAUTOBÚS.", "oro", objeto="autobus", cara="sonrisa", dia=60, t=[120, 120], **R)),
    ("dia 100", S("rodillas", "200 MINUTOS\nDE CARDIO.", cara="sonrisa", meta=True, dia=100, t=[120, 120])),
] + cierre("el mismo", "EL MISMO PASILLO.", 60, 120, pose="rodillas"))

H["sentadilla-salto"] = P("SentadillaSalto100Dias", "SENTADILLAS CON SALTO", "20 AL DÍA · 100 DÍAS", "SALTOS SEGUIDOS", dict(fmt="num", ini=8, meta=20, sufijo="/20"),
    gancho("20 SENTADILLAS CON SALTO\n100 DÍAS", "caido", "sentadilla-salto", "SALTOS SEGUIDOS") + [
    ("dia 1", E("musculo", "TE ARDEN LAS PIERNAS.", "rojo", modo="limite", etiqueta="CUÁDRICEPS · ÁCIDO", dia=1)),
    ("aterrizas", S("sentadilla-salto", "ATERRIZAS DURO.", "rojo", cara="esfuerzo", tiembla=1.2, dia=1, t=[3, 6])),
    ("y en la", S("sentadilla-salto", "LA 8: TE DETIENES.", pose2="caido", cara="rendido", dia=1, t=[7, 8], golpe=9, golpeEn="detienes")),
    ("pero al", S("sentadilla-salto", "OTRA VEZ.", "cian", cara="esfuerzo", dia=2, t=[0, 10])),
    ("dia 7", E("musculo", "ATERRIZAS SUAVE.", "cian", modo="repara", etiqueta="RODILLAS · CONTROL", dia=7)),
    ("dia 30", S("sentadilla-salto", "20 SIN PARAR.", cara="esfuerzo", rayos=True, dia=30, t=[18, 20])),
    ("ya no", S("sentadilla-salto", "YA NO TE DETIENES.", cara="tranquilo", dia=45, t=[20, 20])),
    ("el dia 60", S("salta", "SALTAS MÁS ALTO\nQUE NUNCA.", "oro", cara="sonrisa", rayos=True, dia=60, t=[20, 20], **R)),
    ("dia 100", S("sentadilla-salto", "2.000 SALTOS.", cara="sonrisa", meta=True, dia=100, t=[20, 20])),
] + cierre("las mismas", "LAS MISMAS PIERNAS.", 8, 20, pose="sentadilla-salto"))

H["nueces"] = P("Nueces100Dias", "UN PUÑADO DE NUECES", "AL DÍA · 100 DÍAS", "PUÑADOS DE NUECES", dict(fmt="num", ini=0, meta=100, etiqueta="PUÑADOS"),
    gancho("UN PUÑADO DE NUECES\n100 DÍAS", "encorvado", "fuerza", "PUÑADOS DE NUECES", objeto="papas", objetoB="nueces") + [
    ("dia 1", S("pie", "SE TE OLVIDA.", "rojo", objeto="nueces", cara="serio", dia=1, t=[0, 0])),
    ("te parecen", S("pie", "TE PARECEN ABURRIDAS.", "rojo", objeto="nueces", cara="rendido", dia=1, t=[0, 0])),
    ("y en la", S("sentadoCome", "EN LA TARDE: PAPAS.", objeto="silla+papas", cara="rendido", tiembla=0.6, dia=1, t=[0, 0], golpe=9, golpeEn="comes")),
    ("pero al", S("pie", "OTRA VEZ.", "cian", objeto="nueces", cara="serio", dia=2, t=[2, 2])),
    ("dia 7", E("glucosa", "LLEGAS A LA CENA\nSIN TANTA HAMBRE.", "cian", modo="estable", etiqueta="SACIEDAD · GRASAS BUENAS", dia=7)),
    ("dia 30", S("sentadoCome", "NUECES EN VEZ\nDE PAPAS.", objeto="silla+nueces", cara="sonrisa", dia=30, t=[30, 30])),
    ("ya no", S("pie", "YA NO PICAS\nA MEDIA TARDE.", objeto="papas+tache", cara="tranquilo", dia=45, t=[45, 45])),
    ("el dia 60", S("pie", "TU PIEL SE VE\nMÁS SANA.", "oro", pose2="fuerza", cara="sonrisa", rayos=True, dia=60, t=[60, 60], **R)),
    ("dia 100", S("pie", "100 PUÑADOS.", objeto="nueces", cara="sonrisa", meta=True, dia=100, t=[100, 100])),
] + cierre("el mismo", "EL MISMO FRASCO.", 0, 100, objeto="nueces"))

H["dibujar"] = P("Dibujar100Dias", "DIBUJAR 10 MIN", "AL DÍA · 100 DÍAS", "MINUTOS DIBUJANDO", dict(fmt="num", ini=3, meta=10, sufijo="/10 MIN"),
    gancho("DIBUJAR 10 MIN\n100 DÍAS", "sentadoTriste", "dibujar", "MINUTOS DIBUJANDO", objeto="silla+arrugadas", objetoB="silla+dibujo", mano="lapiz", soloB=True) + [
    ("dia 1", S("sentadoCome", "¿QUÉ DIBUJO?", "rojo", objeto="silla+dibujo-feo", cara="serio", dia=1, t=[0, 1])),
    ("te sale", S("dibujar", "TE SALE HORRIBLE.", "rojo", objeto="silla+dibujo-feo", mano="lapiz", cara="esfuerzo", dia=1, t=[1, 2])),
    ("y a los", S("dibujar", "MINUTO 3:\nLA ARRUGAS.", pose2="sentadoTriste", objeto="silla+arrugadas", cara="rendido", dia=1, t=[2, 3], golpe=9, golpeEn="arrugas")),
    ("pero al", S("dibujar", "OTRA VEZ.", "cian", objeto="silla+dibujo", mano="lapiz", cara="serio", dia=2, t=[0, 4])),
    ("dia 7", S("dibujar", "LÍNEAS MÁS FIRMES.", "cian", objeto="silla+dibujo", mano="lapiz", cara="tranquilo", dia=7, t=[6, 8])),
    ("dia 30", S("dibujar", "TU PRIMER\nCUADERNO LLENO.", objeto="silla+dibujo", mano="lapiz", cara="sonrisa", rayos=True, dia=30, t=[10, 10])),
    ("ya no", S("dibujar", "YA NO ARRUGAS\nLAS HOJAS.", objeto="silla+dibujo", mano="lapiz", cara="tranquilo", dia=45, t=[10, 10])),
    ("el dia 60", E("cerebro", "TU MENTE SE CALMA\nCON EL LÁPIZ.", "oro", modo="calma", etiqueta="CEREBRO · FLUJO", dia=60, **R)),
    ("dia 100", S("dibujar", "1.000 MINUTOS\nDIBUJANDO.", objeto="silla+dibujo", mano="lapiz", cara="sonrisa", meta=True, dia=100, t=[10, 10])),
] + cierre("el mismo", "EL MISMO LÁPIZ.", 3, 10, pose="dibujar", objeto="silla+dibujo"))

H["piernas"] = P("Piernas100Dias", "ELEVACIONES DE PIERNAS", "20 AL DÍA · 100 DÍAS", "ELEVACIONES SEGUIDAS", dict(fmt="num", ini=6, meta=20, sufijo="/20"),
    gancho("20 ELEVACIONES DE PIERNAS\n100 DÍAS", "piernasAbajo", "piernas", "ELEVACIONES SEGUIDAS", objeto="esterilla") + [
    ("dia 1", E("musculo", "TE DUELE LA\nESPALDA BAJA.", "rojo", modo="limite", etiqueta="ESPALDA BAJA · TENSIÓN", dia=1)),
    ("te tiemblan", S("piernasMedio", "TE TIEMBLAN\nLAS PIERNAS.", "rojo", objeto="esterilla", cara="esfuerzo", tiembla=1.5, dia=1, t=[3, 5])),
    ("y en la", S("piernas", "LA 6: LAS DEJAS CAER.", pose2="piernasAbajo", objeto="esterilla", cara="rendido", dia=1, t=[5, 6], golpe=9, golpeEn="caer")),
    ("pero al", S("piernas", "OTRA VEZ.", "cian", objeto="esterilla", cara="esfuerzo", dia=2, t=[0, 8])),
    ("dia 7", E("musculo", "ABDOMEN BAJO\nDESPIERTA.", "cian", modo="repara", etiqueta="ABDOMEN BAJO · ACTIVO", dia=7)),
    ("dia 30", S("piernas", "20 SIN PARAR.", objeto="esterilla", cara="esfuerzo", rayos=True, dia=30, t=[18, 20])),
    ("ya no", E("columna", "YA NO TE DUELE\nLA ESPALDA.", modo="blindada", etiqueta="ESPALDA BAJA · FUERTE", dia=45)),
    ("el dia 60", S("pie", "ABDOMEN MÁS PLANO.", "oro", pose2="fuerza", cara="sonrisa", rayos=True, dia=60, t=[20, 20], **R)),
    ("dia 100", S("piernas", "2.000 ELEVACIONES.", objeto="esterilla", cara="sonrisa", meta=True, dia=100, t=[20, 20])),
] + cierre("el mismo", "EL MISMO SUELO.", 6, 20, pose="piernas", objeto="esterilla"))

H["canasta"] = P("Canasta100Dias", "50 TIROS A LA CANASTA", "AL DÍA · 100 DÍAS", "ENCESTES DE 50", dict(fmt="num", ini=0, meta=40, sufijo="/50", etiqueta="ENCESTES"),
    gancho("50 TIROS A LA CANASTA\n100 DÍAS", "pie", "lanzar", "ENCESTES DE 50", objeto="canasta+pelota-lejos", objetoB="canasta-entra", cara="rendido", caraB="sonrisa") + [
    ("dia 1", S("lanzar", "NO LE ATINAS NI UNA.", "rojo", objeto="canasta-falla", cara="esfuerzo", dia=1, t=[0, 0])),
    ("la pelota", S("pie", "REBOTA LEJOS.", "rojo", objeto="canasta+pelota-lejos", cara="rendido", dia=1, t=[0, 0])),
    ("y al", S("lanzar", "TIRO 20: TE CANSAS.", pose2="caido", objeto="canasta", mano="pelota", cara="rendido", dia=1, t=[0, 1], golpe=9, golpeEn="cansas")),
    ("pero al", S("lanzar", "OTRA VEZ.", "cian", objeto="canasta-falla", cara="serio", dia=2, t=[1, 2])),
    ("dia 7", S("lanzar", "5 DE 50.", "cian", objeto="canasta-entra", cara="sonrisa", dia=7, t=[5, 5])),
    ("dia 30", S("lanzar", "LA MITAD ADENTRO.", objeto="canasta-entra", cara="sonrisa", rayos=True, dia=30, t=[25, 25])),
    ("ya no", S("lanzar", "YA NO PERSIGUES\nLA PELOTA.", objeto="canasta-entra", cara="tranquilo", dia=45, t=[30, 30])),
    ("el dia 60", S("lanzar", "LANZAS SIN PENSAR\nY ENTRA.", "oro", objeto="canasta-entra", cara="sonrisa", rayos=True, dia=60, t=[40, 40], **R)),
    ("dia 100", S("lanzar", "5.000 TIROS.", objeto="canasta-entra", cara="sonrisa", meta=True, dia=100, t=[40, 40])),
] + cierre("la misma", "LA MISMA CANASTA.", 0, 40, pose="lanzar", objeto="canasta"))

H["avena"] = P("Avena100Dias", "AVENA EN EL DESAYUNO", "100 DÍAS", "DESAYUNOS DE AVENA", dict(fmt="num", ini=0, meta=100, etiqueta="DESAYUNOS"),
    gancho("AVENA EN EL\nDESAYUNO", "encorvado", "fuerza", "DESAYUNOS DE AVENA", objeto="galletas", objetoB="avena") + [
    ("dia 1", E("paladar", "TE SABE A NADA.", "rojo", etiqueta="PALADAR · ABURRIDO", dia=1)),
    ("te da", S("encorvado", "FLOJERA DE\nPREPARARLA.", "rojo", objeto="silla+avena", cara="rendido", dia=1, t=[0, 0])),
    ("y a media", S("pie", "MEDIA MAÑANA:\nGALLETA.", pose2="encorvado", objeto="galletas", cara="rendido", dia=1, t=[0, 0], golpe=9, golpeEn="comes")),
    ("pero al", S("sentadoCome", "OTRA VEZ.", "cian", objeto="silla+avena", cara="serio", dia=2, t=[2, 2])),
    ("dia 7", E("glucosa", "SIN HAMBRE HASTA\nLA COMIDA.", "cian", modo="estable", etiqueta="FIBRA · SACIEDAD", dia=7)),
    ("dia 30", E("reloj", "ENERGÍA ESTABLE\nTODA LA MAÑANA.", hora="11:00", modo="dia", etiqueta="11:00 AM · SIN BAJÓN", dia=30)),
    ("ya no comes", S("pie", "YA NO COMES\nGALLETAS.", objeto="galletas+tache", cara="tranquilo", dia=45, t=[45, 45])),
    ("el dia 60", E("corazon", "TU COLESTEROL BAJA.", "oro", modo="fuerte", etiqueta="COLESTEROL · A LA BAJA", dia=60, **R)),
    ("dia 100", S("sentadoCome", "100 DESAYUNOS.", objeto="silla+avena", cara="sonrisa", meta=True, dia=100, t=[100, 100])),
] + cierre("el mismo", "EL MISMO TAZÓN.", 0, 100, objeto="avena"))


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
    lineas = ["// Generado por scripts/cuerpo/marzo.py: videos de la serie de marzo (formato PRO)."]
    lineas += [f'import {var(h)} from "./{h}-voz.json";' for h in hechos]
    lineas += ["", "export const SERIE_MARZO = ["]
    lineas += [f'  {{ id: "{H[h]["id"]}", slug: "{h}-voz", guion: {var(h)} }},' for h in hechos]
    lineas += ["];", ""]
    (RAIZ / "src/Cuerpo100/serieMarzo.ts").write_text("\n".join(lineas))
    return hechos


if __name__ == "__main__":
    serie.H = H
    for h in sys.argv[1:] or list(H):
        serie.construir(h)
        limpiar(h)
    print("registrados:", ", ".join(H[h]["id"] for h in registro()))
