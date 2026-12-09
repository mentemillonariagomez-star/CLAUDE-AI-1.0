"""Tomas de la serie de enero (20 hábitos) de 100 Días Después.

Uso: python3 scripts/cuerpo/enero.py [habito ...]   (sin argumentos: todos)
Usa las mismas piezas que serie.py (anclar tomas a frases de la voz, voz.py, audio.py)
y regenera src/Cuerpo100/serieEnero.ts para registrar las composiciones.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import serie
from serie import E, S, fin, hoja, RAIZ

H = {}

H["correr"] = dict(id="Correr100Dias", habito="CORRER 20 MIN", subtitulo="AL DÍA · 100 DÍAS", grafica="MINUTOS CORRIENDO", cartel="CORRER",
    cuenta=dict(fmt="seg", ini=180, meta=1200, sufijo="/20:00"), tomas=[
    (None, S("corre", "CORRER 20 MIN\nAL DÍA", cara="esfuerzo", dia=1, t=[0, 20])),
    ("durante", S("corre", "DURANTE 100 DÍAS.", rayos=True, cara="esfuerzo", dia=1, t=[20, 40], zoom=1.05)),
    ("dia 1", E("organo", "TE ARDEN LOS PULMONES.", "rojo", organo="pulmones", modo="mal", etiqueta="PULMONES · SIN AIRE")),
    ("te duele", S("corre", "TE DUELE EL COSTADO.", "rojo", tiembla=1.2, cara="esfuerzo", dia=1, t=[100, 160])),
    ("y a los", S("corre", "MINUTO 3: TE DETIENES.", pose2="caido", cara="rendido", tiembla=1.3, dia=1, t=[175, 180], golpe=9, golpeEn="detienes")),
    ("pero", S("corre", "OTRA VEZ.", "cian", cara="serio", dia=2, t=[0, 40])),
    ("tu corazon", E("corazon", "TU CORAZÓN SE HACE FUERTE.", "cian", modo="fuerte", etiqueta="CORAZÓN · BOMBEO")),
    ("dia 30", hoja(30)),
    ("corres", S("corre", "10 MINUTOS SEGUIDOS.", cara="esfuerzo", dia=30, t=[590, 600])),
    ("ya no", S("corre", "YA NO TE DETIENES.", cara="tranquilo", dia=45, t=[800, 820])),
    ("dia 60", hoja(60)),
    ("tus piernas", E("musculo", "PIERNAS LIGERAS.\nDUERMES MEJOR.", "oro", modo="repara", etiqueta="PIERNAS · RESISTENCIA")),
    ("dia 100", hoja(100)),
    ("20 minutos sin", S("corre", "20 MINUTOS SIN PARAR.", cara="sonrisa", meta=True, dia=100, t=[1190, 1200])),
] + fin(dict(pose="corre", fant="LA MISMA CALLE.", frase_fant="la misma"), 180, 1200))

H["abdominales"] = dict(id="Abdominales100Dias", habito="30 ABDOMINALES", subtitulo="AL DÍA · 100 DÍAS", grafica="ABDOMINALES SEGUIDAS", cartel="30 ABDOMINALES",
    cuenta=dict(fmt="num", ini=8, meta=30, sufijo="/30"), tomas=[
    (None, S("abdominales", "30 ABDOMINALES\nAL DÍA", objeto="esterilla", cara="esfuerzo", dia=1, t=[0, 3])),
    ("durante", S("abdominales", "DURANTE 100 DÍAS.", objeto="esterilla", rayos=True, cara="esfuerzo", dia=1, t=[3, 5], zoom=1.05)),
    ("dia 1", S("abdominales", "TE JALA EL CUELLO.", "rojo", objeto="esterilla", tiembla=1.2, cara="esfuerzo", dia=1, t=[5, 7])),
    ("la panza", E("musculo", "LA PANZA ARDE.", "rojo", modo="limite", etiqueta="ABDOMEN · FIBRAS MUSCULARES")),
    ("y en la", S("abdominales", "ABDOMINAL 8: AL SUELO.", pose2="abdoAbajo", objeto="esterilla", cara="rendido", tiembla=1.3, dia=1, t=[7, 8], golpe=9, golpeEn="quedas")),
    ("pero", S("abdominales", "OTRA VEZ.", "cian", objeto="esterilla", cara="serio", dia=2, t=[0, 4])),
    ("tu abdomen", E("musculo", "TU ABDOMEN DESPIERTA.", "cian", modo="repara", etiqueta="ABDOMEN · FIBRAS REPARADAS")),
    ("dia 30", hoja(30)),
    ("tu espalda", E("columna", "LA ESPALDA DEJA DE DOLER.", "cian", modo="blindada", etiqueta="ESPALDA · ZONA LUMBAR")),
    ("ya no", S("abdominales", "YA NO JALAS EL CUELLO.", objeto="esterilla", cara="tranquilo", dia=45, t=[20, 22])),
    ("dia 60", hoja(60)),
    ("te paras", S("pie", "MÁS DERECHO.\nCINTURA FIRME.", "oro", rayos=True, cara="sonrisa", dia=60, t=[26, 26])),
    ("dia 100", hoja(100)),
    ("30 abdominales", S("abdominales", "30 SEGUIDAS.", objeto="esterilla", cara="sonrisa", meta=True, dia=100, t=[28, 30])),
] + fin(dict(pose="abdominales", objeto="esterilla", fant="EL MISMO SUELO.", frase_fant="el mismo"), 8, 30))

H["cafe"] = dict(id="Cafe100Dias", habito="SIN CAFÉ", subtitulo="100 DÍAS", grafica="GANAS DE CAFÉ", cartel="SIN CAFÉ",
    cuenta=dict(fmt="num", ini=10, meta=0, sufijo="/10", etiqueta="GANAS"), tomas=[
    (None, S("pie", "CERO CAFÉ", objeto="taza-no", cara="serio", dia=1, t=[10, 10])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="taza", rayos=True, dia=1, t=[10, 10], zoom=1.05)),
    ("dia 1", E("cerebro", "TE DUELE LA CABEZA.", "rojo", modo="antojo", etiqueta="CEREBRO · ABSTINENCIA")),
    ("bostezas", S("pie", "BOSTEZAS TODO EL DÍA.", "rojo", objeto="taza", tiembla=0.6, cara="esfuerzo", dia=1, t=[10, 10])),
    ("y a las", S("pie", "10 AM: PIDES UN CAFÉ.", objeto="taza", cara="rendido", dia=1, t=[10, 10])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="taza-no", cara="serio", dia=2, t=[9, 8])),
    ("tu cuerpo", E("reloj", "DESPIERTAS SOLO.", "cian", hora="6:30", modo="dia", etiqueta="CUERPO · RELOJ INTERNO")),
    ("dia 30", hoja(30)),
    ("tienes", S("pie", "ENERGÍA SIN TAZA.", "oro", objeto="taza-no", rayos=True, cara="sonrisa", dia=30, t=[3, 3])),
    ("ya no", S("pie", "YA NO LO EXTRAÑAS.", objeto="vaso", cara="tranquilo", dia=45, t=[2, 1])),
    ("dia 60", hoja(60)),
    ("duermes", E("cerebro", "SUEÑO PROFUNDO.\nMENOS NERVIOS.", "oro", modo="sueno", etiqueta="CEREBRO · DESCANSO")),
    ("dia 100", hoja(100)),
    ("100 dias sin", S("pie", "100 DÍAS SIN CAFÉ.", objeto="taza-no", cara="sonrisa", meta=True, dia=100, t=[0, 0])),
] + fin(dict(pose="pie", objeto="taza", fant="LA MISMA MAÑANA.", frase_fant="la misma"), 10, 0))

H["diario"] = dict(id="Diario100Dias", habito="ESCRIBIR UN DIARIO", subtitulo="5 MIN AL DÍA · 100 DÍAS", grafica="LÍNEAS ESCRITAS AL DÍA", cartel="DIARIO",
    cuenta=dict(fmt="num", ini=3, meta=20, sufijo="/20", etiqueta="LÍNEAS"), tomas=[
    (None, S("sentadoLee", "ESCRIBIR 5 MIN\nEN UN DIARIO", objeto="sofa+cuaderno-blanco", cara="serio", dia=1, t=[0, 0])),
    ("durante", S("sentadoLee", "DURANTE 100 DÍAS.", objeto="sofa+cuaderno", rayos=True, dia=1, t=[0, 1])),
    ("dia 1", S("sentadoLee", "LA HOJA EN BLANCO.", "rojo", objeto="sofa+cuaderno-blanco", cara="esfuerzo", dia=1, t=[1, 1])),
    ("no sabes", E("cerebro", "NO SABES QUÉ PONER.", "rojo", modo="antojo", etiqueta="CEREBRO · BLOQUEO")),
    ("y a la", S("sentadoLee", "LÍNEA 3: LO CIERRAS.", objeto="sofa+cuaderno", cara="rendido", dia=1, t=[3, 3])),
    ("pero", S("sentadoLee", "OTRA VEZ.", "cian", objeto="sofa+cuaderno", cara="serio", dia=2, t=[0, 4])),
    ("tu mente", E("cerebro", "TU MENTE SE ORDENA.", "cian", modo="calma", etiqueta="CEREBRO · ORDEN")),
    ("dia 30", hoja(30)),
    ("las palabras", S("sentadoLee", "LAS PALABRAS SALEN SOLAS.", objeto="sofa+cuaderno", cara="tranquilo", dia=30, t=[12, 14])),
    ("ya no", S("sentadoLee", "YA NO TE BLOQUEAS.", objeto="sofa+cuaderno", cara="tranquilo", dia=45, t=[16, 18])),
    ("dia 60", hoja(60)),
    ("entiendes", E("cerebro", "ENTIENDES LO QUE SIENTES.", "oro", modo="calma", etiqueta="CEREBRO · EMOCIONES")),
    ("dia 100", hoja(100)),
    ("un cuaderno", S("sentadoLee", "UN CUADERNO LLENO.", objeto="sofa+cuaderno", cara="sonrisa", meta=True, dia=100, t=[20, 20])),
] + fin(dict(pose="sentadoLee", objeto="sofa+cuaderno", fant="LA MISMA PLUMA.", frase_fant="la misma"), 3, 20))

H["escaleras"] = dict(id="Escaleras100Dias", habito="SUBIR ESCALERAS", subtitulo="SIN ELEVADOR · 100 DÍAS", grafica="PISOS SIN PARAR", cartel="ESCALERAS",
    cuenta=dict(fmt="num", ini=3, meta=10, sufijo="/10 PISOS"), tomas=[
    (None, S("camina", "SUBIR POR\nLAS ESCALERAS", cara="serio", dia=1, t=[1, 2])),
    ("durante", S("camina", "DURANTE 100 DÍAS.", rayos=True, dia=1, t=[2, 2], zoom=1.05)),
    ("dia 1", E("escaleras", "TE ARDEN LAS PIERNAS.", "rojo", etiqueta="PIERNAS · CUÁDRICEPS")),
    ("te falta", E("organo", "TE FALTA EL AIRE.", "rojo", organo="pulmones", modo="mal", etiqueta="PULMONES · RESPIRACIÓN")),
    ("y en el", S("camina", "PISO 3: ELEVADOR.", pose2="caido", cara="rendido", tiembla=1.2, dia=1, t=[2, 3], golpe=9, golpeEn="tomas")),
    ("pero", S("camina", "OTRA VEZ.", "cian", cara="serio", dia=2, t=[0, 3])),
    ("tus piernas", E("musculo", "PIERNAS MÁS FUERTES.", "cian", modo="repara", etiqueta="PIERNAS · FIBRAS REPARADAS")),
    ("dia 30", hoja(30)),
    ("llegas", E("escaleras", "PISO 5 SIN AHOGO.", "oro", etiqueta="PULMONES · RESPIRACIÓN")),
    ("ya no", S("camina", "YA NO TE AHOGAS.", cara="tranquilo", dia=45, t=[6, 7])),
    ("dia 60", hoja(60)),
    ("subes", S("camina", "SUBES HABLANDO.", "oro", rayos=True, cara="sonrisa", dia=60, t=[8, 8])),
    ("dia 100", hoja(100)),
    ("10 pisos", S("camina", "10 PISOS SIN PARAR.", cara="sonrisa", meta=True, dia=100, t=[9, 10])),
] + fin(dict(pose="camina", fant="LAS MISMAS ESCALERAS.", frase_fant="las mismas"), 3, 10))

H["pan"] = dict(id="Pan100Dias", habito="SIN PAN BLANCO", subtitulo="100 DÍAS", grafica="NIVEL DE ANTOJOS", cartel="SIN PAN BLANCO",
    cuenta=dict(fmt="num", ini=10, meta=0, sufijo="/10", etiqueta="ANTOJOS"), tomas=[
    (None, S("pie", "CERO PAN BLANCO", objeto="pan-no", cara="serio", dia=1, t=[10, 10])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="pan", rayos=True, dia=1, t=[10, 10], zoom=1.05)),
    ("dia 1", S("pie", "HUELES PAN RECIÉN HECHO.", "rojo", objeto="pan", tiembla=0.8, cara="esfuerzo", dia=1, t=[10, 10])),
    ("se te", E("cerebro", "SE TE ANTOJA CON TODO.", "rojo", modo="antojo", etiqueta="CEREBRO · ANTOJO")),
    ("y en la", S("pie", "EN LA CENA: PAN DULCE.", objeto="pan-dulce", cara="rendido", dia=1, t=[10, 10])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="pan-no", cara="serio", dia=2, t=[9, 8])),
    ("tu azucar", E("glucosa", "TU AZÚCAR SE CALMA.", "cian", modo="estable", etiqueta="SANGRE · GLUCOSA")),
    ("dia 30", hoja(30)),
    ("menos", S("pie", "MENOS SUEÑO AL COMER.", objeto="ensalada", cara="tranquilo", dia=30, t=[4, 3])),
    ("ya no", S("pie", "YA NO LO EXTRAÑAS.", objeto="pan-no", cara="tranquilo", dia=45, t=[2, 1])),
    ("dia 60", hoja(60)),
    ("tu panza", E("organo", "PANZA DESINFLADA.\nENERGÍA ESTABLE.", "oro", organo="estomago", modo="bien", etiqueta="ESTÓMAGO · DESINFLAMADO")),
    ("dia 100", hoja(100)),
    ("100 dias sin", S("pie", "100 DÍAS SIN PAN BLANCO.", objeto="pan-no", cara="sonrisa", meta=True, dia=100, t=[0, 0])),
] + fin(dict(pose="pie", objeto="pan", fant="LA MISMA MESA.", frase_fant="la misma"), 10, 0))

H["burpees"] = dict(id="Burpees100Dias", habito="20 BURPEES", subtitulo="AL DÍA · 100 DÍAS", grafica="BURPEES SEGUIDOS", cartel="20 BURPEES",
    cuenta=dict(fmt="num", ini=5, meta=20, sufijo="/20"), tomas=[
    (None, S("burpees", "20 BURPEES\nAL DÍA", cara="esfuerzo", dia=1, t=[0, 2])),
    ("durante", S("burpees", "DURANTE 100 DÍAS.", rayos=True, cara="esfuerzo", dia=1, t=[2, 3], zoom=1.05)),
    ("dia 1", E("organo", "TE FALTA EL AIRE.", "rojo", organo="pulmones", modo="mal", etiqueta="PULMONES · SIN AIRE")),
    ("te tiemblan", S("burpees", "TE TIEMBLAN LOS BRAZOS.", "rojo", tiembla=1.2, cara="esfuerzo", dia=1, t=[3, 4])),
    ("y en el", S("burpees", "BURPEE 5: AL SUELO.", pose2="suelo", cara="rendido", tiembla=1.3, dia=1, t=[4, 5], golpe=9, golpeEn="tiras")),
    ("pero", S("burpees", "OTRA VEZ.", "cian", cara="serio", dia=2, t=[0, 4])),
    ("todo tu", E("corazon", "TODO TU CUERPO TRABAJA.", "cian", modo="fuerte", etiqueta="CORAZÓN · RESISTENCIA")),
    ("dia 30", hoja(30)),
    ("haces", S("burpees", "12 SEGUIDOS.", cara="esfuerzo", dia=30, t=[10, 12])),
    ("ya no", S("burpees", "YA NO TE TIRAS AL SUELO.", cara="tranquilo", dia=45, t=[15, 16])),
    ("dia 60", hoja(60)),
    ("subes", E("escaleras", "ESCALERAS Y BOLSAS: FÁCIL.", "oro", etiqueta="CUERPO · FUERZA ÚTIL")),
    ("dia 100", hoja(100)),
    ("20 burpees", S("burpees", "20 SIN PARAR.", cara="sonrisa", meta=True, dia=100, t=[19, 20])),
] + fin(dict(pose="burpees", fant="EL MISMO CUARTO.", frase_fant="el mismo"), 5, 20))

H["respirar"] = dict(id="Respirar100Dias", habito="RESPIRAR 5 MIN", subtitulo="AL DÍA · 100 DÍAS", grafica="TIEMPO RESPIRANDO", cartel="RESPIRAR",
    cuenta=dict(fmt="seg", ini=60, meta=300, sufijo="/5:00"), tomas=[
    (None, S("meditar", "RESPIRAR PROFUNDO\n5 MINUTOS", objeto="esterilla", cara="tranquilo", dia=1, t=[0, 10])),
    ("durante", S("meditar", "DURANTE 100 DÍAS.", objeto="esterilla", rayos=True, dia=1, t=[10, 20])),
    ("dia 1", S("meditar", "TE ABURRES.", "rojo", objeto="esterilla", tiembla=0.6, cara="esfuerzo", dia=1, t=[20, 40])),
    ("te distraes", E("cerebro", "TE DISTRAES.", "rojo", modo="antojo", etiqueta="CEREBRO · RUIDO MENTAL")),
    ("y al", S("meditar", "MINUTO 1: EL CELULAR.", objeto="esterilla+celular-mesa", cara="rendido", dia=1, t=[58, 60])),
    ("pero", S("meditar", "OTRA VEZ.", "cian", objeto="esterilla", cara="serio", dia=2, t=[0, 20])),
    ("tus pulmones", E("organo", "PULMONES LLENOS.", "cian", organo="pulmones", modo="bien", etiqueta="PULMONES · RESPIRACIÓN")),
    ("dia 30", hoja(30)),
    ("te calmas", S("meditar", "CALMA EN SEGUNDOS.", objeto="esterilla", cara="tranquilo", dia=30, t=[150, 160])),
    ("ya no", S("meditar", "YA NO TE DISTRAES.", objeto="esterilla", cara="tranquilo", dia=45, t=[220, 230])),
    ("dia 60", hoja(60)),
    ("menos", E("cerebro", "MENOS ANSIEDAD.\nDUERMES RÁPIDO.", "oro", modo="calma", etiqueta="CEREBRO · CALMA")),
    ("dia 100", hoja(100)),
    ("5 minutos de", S("meditar", "5 MINUTOS DE CALMA.", objeto="esterilla", cara="sonrisa", meta=True, dia=100, t=[295, 300])),
] + fin(dict(pose="meditar", objeto="esterilla", fant="EL MISMO AIRE.", frase_fant="el mismo"), 60, 300))

H["cama"] = dict(id="Cama100Dias", habito="HACER LA CAMA", subtitulo="CADA MAÑANA · 100 DÍAS", grafica="CAMAS HECHAS", cartel="HACER LA CAMA",
    cuenta=dict(fmt="num", ini=0, meta=100, sufijo="/100", etiqueta="CAMAS"), tomas=[
    (None, S("estira-poco", "HACER LA CAMA\nCADA MAÑANA", objeto="cama", cara="serio", dia=1, t=[0, 0])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="cama", rayos=True, dia=1, t=[0, 0])),
    ("dia 1", E("reloj", "TIENES PRISA.", "rojo", hora="7:45", modo="dia", etiqueta="MAÑANA · SIN TIEMPO")),
    ("te da", S("pie", "TE DA FLOJERA.", "rojo", objeto="cama", tiembla=0.6, cara="esfuerzo", dia=1, t=[0, 0])),
    ("y a medio", S("estira-poco", "LA DEJAS A MEDIAS.", pose2="pie", objeto="cama", cara="rendido", dia=1, t=[0, 0])),
    ("pero", S("estira-poco", "OTRA VEZ.", "cian", objeto="cama", cara="serio", dia=2, t=[1, 2])),
    ("tu dia", E("cerebro", "EMPIEZAS CON ALGO HECHO.", "cian", modo="calma", etiqueta="CEREBRO · LOGRO")),
    ("dia 30", hoja(30)),
    ("la haces", S("estira-poco", "LA HACES SIN PENSAR.", objeto="cama", cara="tranquilo", dia=30, t=[29, 30])),
    ("ya no", S("pie", "YA NO TE DA FLOJERA.", objeto="cama", cara="tranquilo", dia=45, t=[44, 45])),
    ("dia 60", hoja(60)),
    ("tu cuarto", E("cerebro", "CUARTO EN ORDEN.\nCABEZA TAMBIÉN.", "oro", modo="calma", etiqueta="CEREBRO · ORDEN")),
    ("dia 100", hoja(100)),
    ("100 camas", S("pie", "100 CAMAS HECHAS.", objeto="cama", cara="sonrisa", meta=True, dia=100, t=[100, 100])),
] + fin(dict(pose="pie", objeto="cama", fant="LA MISMA CAMA.", frase_fant="la misma"), 0, 100))

H["pared"] = dict(id="Pared100Dias", habito="SENTADILLA EN PARED", subtitulo="1 MIN AL DÍA · 100 DÍAS", grafica="SEGUNDOS AGUANTANDO", cartel="PARED",
    cuenta=dict(fmt="seg", ini=15, meta=60, sufijo="/1:00"), tomas=[
    (None, S("pared", "1 MINUTO DE\nSENTADILLA EN PARED", objeto="pared", cara="esfuerzo", dia=1, t=[0, 2])),
    ("durante", S("pared", "DURANTE 100 DÍAS.", objeto="pared", rayos=True, cara="esfuerzo", dia=1, t=[2, 4])),
    ("dia 1", S("pared", "TE TIEMBLAN LAS PIERNAS.", "rojo", objeto="pared", tiembla=1.2, cara="esfuerzo", dia=1, t=[5, 9])),
    ("te arden", E("musculo", "TE ARDEN LOS MUSLOS.", "rojo", modo="limite", etiqueta="PIERNAS · CUÁDRICEPS")),
    ("y a los", S("pared", "15 SEGUNDOS: AL SUELO.", pose2="caido", objeto="pared", cara="rendido", tiembla=1.3, dia=1, t=[14, 15], golpe=9, golpeEn="sientas")),
    ("pero", S("pared", "OTRA VEZ.", "cian", objeto="pared", cara="serio", dia=2, t=[0, 5])),
    ("tus piernas", E("musculo", "PIERNAS QUE AGUANTAN.", "cian", modo="repara", etiqueta="PIERNAS · FIBRAS REPARADAS")),
    ("dia 30", hoja(30)),
    ("aguantas", S("pared", "40 SEGUNDOS.", objeto="pared", cara="esfuerzo", dia=30, t=[36, 40])),
    ("ya no", S("pared", "YA NO TIEMBLAS.", objeto="pared", cara="tranquilo", dia=45, t=[46, 50])),
    ("dia 60", hoja(60)),
    ("tus rodillas", E("escaleras", "RODILLAS FIRMES.\nESCALERAS SIN DOLOR.", "oro", etiqueta="RODILLAS · ESTABLES")),
    ("dia 100", hoja(100)),
    ("1 minuto completo", S("pared", "1 MINUTO COMPLETO.", objeto="pared", cara="sonrisa", meta=True, dia=100, t=[57, 60])),
] + fin(dict(pose="pared", objeto="pared", fant="LA MISMA PARED.", frase_fant="la misma"), 15, 60))

H["cenar"] = dict(id="Cenar100Dias", habito="CENAR ANTES DE LAS 8", subtitulo="100 DÍAS", grafica="HORA DE LA ÚLTIMA COMIDA", cartel="CENAR TEMPRANO",
    cuenta=dict(fmt="hora", ini=1380, meta=1200, etiqueta="CENA"), tomas=[
    (None, S("pie", "CENAR ANTES\nDE LAS 8 PM", objeto="ensalada", cara="serio", dia=1, t=[1380, 1380])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="ensalada", rayos=True, dia=1, t=[1380, 1380], zoom=1.05)),
    ("dia 1", E("reloj", "TE DA HAMBRE TARDE.", "rojo", hora="10:00", modo="noche", etiqueta="NOCHE · HAMBRE")),
    ("abres", S("pie", "ABRES EL REFRI.", "rojo", objeto="refri", tiembla=0.6, cara="esfuerzo", dia=1, t=[1380, 1380])),
    ("y a las", S("pie", "11 PM: UN SÁNDWICH.", objeto="pan", cara="rendido", dia=1, t=[1380, 1380])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="ensalada", cara="serio", dia=2, t=[1260, 1230])),
    ("tu estomago", E("organo", "TU ESTÓMAGO DESCANSA.", "cian", organo="estomago", modo="bien", etiqueta="ESTÓMAGO · DIGESTIÓN")),
    ("dia 30", hoja(30)),
    ("te duermes", S("acostado", "DUERMES LIGERO.", objeto="cama-zzz", cara="tranquilo", dia=30, t=[1215, 1210])),
    ("ya no", S("pie", "YA NO ASALTAS EL REFRI.", objeto="ensalada", cara="tranquilo", dia=45, t=[1205, 1200])),
    ("dia 60", hoja(60)),
    ("menos", E("organo", "MENOS ACIDEZ.\nHAMBRE DE VERDAD.", "oro", organo="estomago", modo="bien", etiqueta="ESTÓMAGO · SIN ACIDEZ")),
    ("dia 100", hoja(100)),
    ("100 noches", S("pie", "100 NOCHES.", objeto="ensalada", cara="sonrisa", meta=True, dia=100, t=[1200, 1200])),
] + fin(dict(pose="pie", objeto="ensalada", fant="LA MISMA COCINA.", frase_fant="la misma"), 1380, 1200))

H["verduras"] = dict(id="Verduras100Dias", habito="VERDURAS", subtitulo="EN CADA COMIDA · 100 DÍAS", grafica="COMIDAS CON VERDURAS", cartel="VERDURAS",
    cuenta=dict(fmt="num", ini=0, meta=300, sufijo="/300", etiqueta="COMIDAS"), tomas=[
    (None, S("pie", "VERDURAS EN\nCADA COMIDA", objeto="ensalada", cara="serio", dia=1, t=[0, 0])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="ensalada", rayos=True, dia=1, t=[0, 1], zoom=1.05)),
    ("dia 1", E("paladar", "NO TE SABEN A NADA.", "rojo", etiqueta="LENGUA · SABOR")),
    ("las haces", S("pie", "LAS HACES A UN LADO.", "rojo", objeto="ensalada", tiembla=0.6, cara="esfuerzo", dia=1, t=[1, 1])),
    ("y en la", S("pie", "EN LA CENA: SOLO PAPAS.", objeto="papas", cara="rendido", dia=1, t=[1, 1])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="ensalada", cara="serio", dia=2, t=[1, 3])),
    ("tu intestino", E("organo", "TU INTESTINO TRABAJA MEJOR.", "cian", organo="estomago", modo="bien", etiqueta="INTESTINO · FIBRA")),
    ("dia 30", hoja(30)),
    ("te llenas", S("pie", "TE LLENAS MÁS RÁPIDO.", objeto="ensalada", cara="tranquilo", dia=30, t=[88, 90])),
    ("ya no", S("pie", "YA NO LAS APARTAS.", objeto="ensalada", cara="tranquilo", dia=45, t=[133, 135])),
    ("dia 60", hoja(60)),
    ("tu digestion", E("glucosa", "DIGESTIÓN LIGERA.\nMEJOR PIEL.", "oro", modo="estable", etiqueta="SANGRE · NUTRIENTES")),
    ("dia 100", hoja(100)),
    ("300", S("pie", "300 COMIDAS CON VERDURAS.", objeto="ensalada", cara="sonrisa", meta=True, dia=100, t=[300, 300])),
] + fin(dict(pose="pie", objeto="ensalada", fant="EL MISMO PLATO.", frase_fant="el mismo"), 0, 300))

H["postura"] = dict(id="Postura100Dias", habito="ESPALDA RECTA", subtitulo="100 DÍAS", grafica="MINUTOS CON LA ESPALDA RECTA", cartel="ESPALDA RECTA",
    cuenta=dict(fmt="num", ini=5, meta=480, sufijo="MIN", etiqueta="RECTO"), tomas=[
    (None, S("recto", "SENTARTE CON\nLA ESPALDA RECTA", objeto="silla", cara="serio", dia=1, t=[0, 1])),
    ("durante", S("recto", "DURANTE 100 DÍAS.", objeto="silla", rayos=True, dia=1, t=[1, 2])),
    ("dia 1", S("recto", "TE ENCORVAS SIN DARTE CUENTA.", "rojo", pose2="encorvado", objeto="silla", cara="esfuerzo", dia=1, t=[2, 3])),
    ("te cansa", E("musculo", "TE CANSA LA ESPALDA.", "rojo", modo="limite", etiqueta="ESPALDA · MÚSCULOS")),
    ("y a los", S("encorvado", "MINUTO 5: JOROBADO.", objeto="silla", cara="rendido", dia=1, t=[5, 5])),
    ("pero", S("encorvado", "OTRA VEZ.", "cian", pose2="recto", objeto="silla", cara="serio", dia=2, t=[0, 10])),
    ("tus musculos", E("columna", "TUS MÚSCULOS TE SOSTIENEN.", "cian", modo="despierta", etiqueta="ESPALDA · MÚSCULOS")),
    ("dia 30", hoja(30)),
    ("te enderezas", S("encorvado", "TE ENDEREZAS SOLO.", pose2="recto", objeto="silla", cara="tranquilo", dia=30, t=[120, 130])),
    ("ya no", S("recto", "YA NO TE ENCORVAS.", objeto="silla", cara="tranquilo", dia=45, t=[200, 220])),
    ("dia 60", hoja(60)),
    ("se va", E("columna", "ADIÓS DOLOR DE CUELLO.", "oro", modo="blindada", etiqueta="CUELLO · SIN DOLOR")),
    ("dia 100", hoja(100)),
    ("espalda recta todo", S("recto", "RECTA TODO EL DÍA.", objeto="silla", cara="sonrisa", meta=True, dia=100, t=[470, 480])),
] + fin(dict(pose="recto", objeto="silla", fant="LA MISMA SILLA.", frase_fant="la misma"), 5, 480))

H["bicicleta"] = dict(id="Bicicleta100Dias", habito="BICICLETA 20 MIN", subtitulo="AL DÍA · 100 DÍAS", grafica="MINUTOS PEDALEANDO", cartel="BICICLETA",
    cuenta=dict(fmt="seg", ini=300, meta=1200, sufijo="/20:00"), tomas=[
    (None, S("bici", "20 MINUTOS\nDE BICICLETA", objeto="bici", cara="esfuerzo", dia=1, t=[0, 20])),
    ("durante", S("bici", "DURANTE 100 DÍAS.", objeto="bici", rayos=True, cara="esfuerzo", dia=1, t=[20, 40])),
    ("dia 1", E("musculo", "TE ARDEN LOS MUSLOS.", "rojo", modo="limite", etiqueta="PIERNAS · CUÁDRICEPS")),
    ("te duele", S("bici", "TE DUELE EL ASIENTO.", "rojo", objeto="bici", tiembla=1, cara="esfuerzo", dia=1, t=[200, 260])),
    ("y a los", S("bici", "MINUTO 5: TE BAJAS.", pose2="pie", objeto="bici", cara="rendido", dia=1, t=[295, 300], golpe=9, golpeEn="bajas")),
    ("pero", S("bici", "OTRA VEZ.", "cian", objeto="bici", cara="serio", dia=2, t=[0, 40])),
    ("tu corazon", E("corazon", "CORAZÓN Y PIERNAS: FUERTES.", "cian", modo="fuerte", etiqueta="CORAZÓN · BOMBEO")),
    ("dia 30", hoja(30)),
    ("subes", S("bici", "SUBES LA LOMA.", objeto="bici", rayos=True, cara="esfuerzo", dia=30, t=[700, 720])),
    ("ya no", S("bici", "YA NO TE DUELE.", objeto="bici", cara="tranquilo", dia=45, t=[900, 920])),
    ("dia 60", hoja(60)),
    ("tus rodillas", E("organo", "RODILLAS SANAS.\nRESPIRAS MEJOR.", "oro", organo="pulmones", modo="bien", etiqueta="PULMONES · CAPACIDAD")),
    ("dia 100", hoja(100)),
    ("20 minutos sin", S("bici", "20 MINUTOS SIN PARAR.", objeto="bici", cara="sonrisa", meta=True, dia=100, t=[1190, 1200])),
] + fin(dict(pose="bici", objeto="bici", fant="LA MISMA BICI.", frase_fant="la misma"), 300, 1200))

H["comer-despacio"] = dict(id="ComerSinPantalla100Dias", habito="COMER SIN PANTALLA", subtitulo="DESPACIO · 100 DÍAS", grafica="MINUTOS POR COMIDA", cartel="SIN PANTALLA",
    cuenta=dict(fmt="num", ini=5, meta=20, sufijo="MIN", etiqueta="COMIENDO"), tomas=[
    (None, S("sentadoCome", "COMER SIN\nPANTALLA", objeto="silla+ensalada", cara="serio", dia=1, t=[5, 5])),
    ("durante", S("sentadoCome", "DURANTE 100 DÍAS.", objeto="silla+ensalada", rayos=True, dia=1, t=[5, 5])),
    ("dia 1", S("sentadoCome", "COMES EN 5 MINUTOS.", "rojo", objeto="silla+ensalada", tiembla=0.6, cara="esfuerzo", dia=1, t=[5, 5])),
    ("buscas", E("cerebro", "BUSCAS EL CELULAR.", "rojo", modo="antojo", etiqueta="CEREBRO · DISTRACCIÓN")),
    ("y al", S("sentadoCome", "SEGUNDO BOCADO: VIDEOS.", objeto="silla+ensalada-cel", cara="rendido", dia=1, t=[5, 5])),
    ("pero", S("sentadoCome", "OTRA VEZ.", "cian", objeto="silla+ensalada", cara="serio", dia=2, t=[6, 8])),
    ("tu estomago", E("organo", "TU ESTÓMAGO AVISA: LLENO.", "cian", organo="estomago", modo="bien", etiqueta="ESTÓMAGO · SACIEDAD")),
    ("dia 30", hoja(30)),
    ("comes en", S("sentadoCome", "20 MINUTOS, SIN PRISA.", objeto="silla+ensalada", cara="tranquilo", dia=30, t=[19, 20])),
    ("ya no", S("sentadoCome", "YA NO BUSCAS EL CELULAR.", objeto="silla+ensalada", cara="tranquilo", dia=45, t=[20, 20])),
    ("dia 60", hoja(60)),
    ("comes menos", E("glucosa", "COMES MENOS.\nSIN PESADEZ.", "oro", modo="estable", etiqueta="SANGRE · SACIEDAD")),
    ("dia 100", hoja(100)),
    ("cada comida", S("sentadoCome", "CADA COMIDA, SIN PANTALLA.", objeto="silla+ensalada", cara="sonrisa", meta=True, dia=100, t=[20, 20])),
] + fin(dict(pose="sentadoCome", objeto="silla+ensalada", fant="LA MISMA COMIDA.", frase_fant="la misma"), 5, 20))

H["sol"] = dict(id="Sol100Dias", habito="SOL DE LA MAÑANA", subtitulo="10 MIN · 100 DÍAS", grafica="MINUTOS AL SOL", cartel="SOL",
    cuenta=dict(fmt="seg", ini=120, meta=600, sufijo="/10:00"), tomas=[
    (None, S("pie", "10 MINUTOS\nDE SOL", objeto="sol", cara="serio", dia=1, t=[0, 20])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="sol", rayos=True, dia=1, t=[20, 40], zoom=1.05)),
    ("dia 1", E("reloj", "TIENES PRISA.", "rojo", hora="7:00", modo="dia", etiqueta="MAÑANA · SIN TIEMPO")),
    ("hace frio", S("pie", "HACE FRÍO.", "rojo", objeto="sol-frio", tiembla=1.2, cara="esfuerzo", dia=1, t=[60, 100])),
    ("y al", S("pie", "MINUTO 2: ADENTRO.", objeto="sol-frio", cara="rendido", dia=1, t=[115, 120])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="sol", cara="serio", dia=2, t=[0, 60])),
    ("tu reloj", E("reloj", "TU RELOJ SE AJUSTA.", "cian", hora="6:30", modo="dia", etiqueta="CUERPO · RELOJ INTERNO")),
    ("dia 30", hoja(30)),
    ("despiertas", S("pie", "DESPIERTAS CON ENERGÍA.", "oro", objeto="sol", rayos=True, cara="sonrisa", dia=30, t=[400, 420])),
    ("ya no", S("pie", "YA NO TE METES.", objeto="sol", cara="tranquilo", dia=45, t=[500, 520])),
    ("dia 60", hoja(60)),
    ("duermes", E("cerebro", "DUERMES MEJOR.\nTU ÁNIMO SUBE.", "oro", modo="calma", etiqueta="CEREBRO · ÁNIMO")),
    ("dia 100", hoja(100)),
    ("10 minutos de sol", S("pie", "10 MINUTOS DE SOL.", objeto="sol", cara="sonrisa", meta=True, dia=100, t=[590, 600])),
] + fin(dict(pose="pie", objeto="sol", fant="EL MISMO SOL.", frase_fant="el mismo"), 120, 600))

H["ingles"] = dict(id="Ingles100Dias", habito="15 MIN DE INGLÉS", subtitulo="AL DÍA · 100 DÍAS", grafica="MINUTOS DE INGLÉS", cartel="INGLÉS",
    cuenta=dict(fmt="num", ini=5, meta=1500, sufijo="MIN", etiqueta="INGLÉS"), tomas=[
    (None, S("sentadoLee", "15 MINUTOS\nDE INGLÉS", objeto="sofa+sofa-cel", cara="serio", dia=1, t=[0, 1])),
    ("durante", S("sentadoLee", "DURANTE 100 DÍAS.", objeto="sofa+sofa-cel", rayos=True, dia=1, t=[1, 2])),
    ("dia 1", E("cerebro", "NO ENTIENDES NADA.", "rojo", modo="antojo", etiqueta="CEREBRO · IDIOMA NUEVO")),
    ("te da", S("sentadoLee", "TE DA PENA HABLAR.", "rojo", objeto="sofa+sofa-cel", tiembla=0.6, cara="esfuerzo", dia=1, t=[3, 4])),
    ("y a los", S("sentadoLee", "MINUTO 5: LA CIERRAS.", objeto="sofa", cara="rendido", dia=1, t=[5, 5])),
    ("pero", S("sentadoLee", "OTRA VEZ.", "cian", objeto="sofa+sofa-cel", cara="serio", dia=2, t=[5, 10])),
    ("tu cerebro", E("cerebro", "RECONOCES PALABRAS.", "cian", modo="calma", etiqueta="CEREBRO · VOCABULARIO")),
    ("dia 30", hoja(30)),
    ("entiendes", S("sentadoLee", "ENTIENDES CANCIONES.", objeto="sofa+sofa-cel", cara="tranquilo", dia=30, t=[440, 450])),
    ("ya no", S("pie", "YA NO TE DA PENA.", cara="sonrisa", dia=45, t=[650, 675])),
    ("dia 60", hoja(60)),
    ("ves", S("sentadoLee", "SERIES SIN SUBTÍTULOS.", "oro", objeto="sofa+sofa-cel", cara="sonrisa", dia=60, t=[890, 900])),
    ("dia 100", hoja(100)),
    ("1 500", S("sentadoLee", "1.500 MINUTOS.", objeto="sofa+sofa-cel", cara="sonrisa", meta=True, dia=100, t=[1490, 1500])),
] + fin(dict(pose="sentadoLee", objeto="sofa+sofa-cel", fant="EL MISMO IDIOMA.", frase_fant="el mismo"), 5, 1500))

H["dulces"] = dict(id="Dulces100Dias", habito="SIN DULCES", subtitulo="100 DÍAS", grafica="NIVEL DE ANTOJOS", cartel="SIN DULCES",
    cuenta=dict(fmt="num", ini=10, meta=0, sufijo="/10", etiqueta="ANTOJOS"), tomas=[
    (None, S("pie", "CERO DULCES", objeto="chocolate-no", cara="serio", dia=1, t=[10, 10])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="chocolate", rayos=True, dia=1, t=[10, 10], zoom=1.05)),
    ("dia 1", E("cerebro", "VES UN CHOCOLATE.", "rojo", modo="antojo", etiqueta="CEREBRO · ANTOJO")),
    ("te tiembla", S("pie", "TE TIEMBLA LA MANO.", "rojo", objeto="chocolate", tiembla=1.2, cara="esfuerzo", dia=1, t=[10, 10])),
    ("y en la", S("pie", "TE LO COMES.", objeto="chocolate", cara="rendido", dia=1, t=[10, 10])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="chocolate-no", cara="serio", dia=2, t=[9, 8])),
    ("tu lengua", E("paladar", "SIENTES EL SABOR REAL.", "cian", etiqueta="LENGUA · SABOR")),
    ("dia 30", hoja(30)),
    ("la fruta", S("pie", "LA FRUTA SABE DULCE.", objeto="fruta", cara="tranquilo", dia=30, t=[3, 3])),
    ("ya no", S("pie", "YA NO LOS EXTRAÑAS.", objeto="chocolate-no", cara="tranquilo", dia=45, t=[2, 1])),
    ("dia 60", hoja(60)),
    ("menos caries", E("glucosa", "MENOS ANTOJOS.\nMÁS ENERGÍA.", "oro", modo="estable", etiqueta="SANGRE · GLUCOSA")),
    ("dia 100", hoja(100)),
    ("100 dias sin", S("pie", "100 DÍAS SIN DULCES.", objeto="chocolate-no", cara="sonrisa", meta=True, dia=100, t=[0, 0])),
] + fin(dict(pose="pie", objeto="chocolate", fant="LA MISMA TIENDA.", frase_fant="la misma"), 10, 0))

H["zancadas"] = dict(id="Zancadas100Dias", habito="30 ZANCADAS", subtitulo="AL DÍA · 100 DÍAS", grafica="ZANCADAS SEGUIDAS", cartel="30 ZANCADAS",
    cuenta=dict(fmt="num", ini=10, meta=30, sufijo="/30"), tomas=[
    (None, S("zancadas", "30 ZANCADAS\nAL DÍA", cara="esfuerzo", dia=1, t=[0, 3])),
    ("durante", S("zancadas", "DURANTE 100 DÍAS.", rayos=True, cara="esfuerzo", dia=1, t=[3, 6], zoom=1.05)),
    ("dia 1", S("zancadas", "PIERDES EL EQUILIBRIO.", "rojo", tiembla=1.4, cara="esfuerzo", dia=1, t=[6, 8])),
    ("te arden", E("musculo", "TE ARDEN LAS PIERNAS.", "rojo", modo="limite", etiqueta="PIERNAS · GLÚTEOS")),
    ("y en la", S("zancadas", "ZANCADA 10: TE DETIENES.", pose2="caido", cara="rendido", tiembla=1.3, dia=1, t=[9, 10], golpe=9, golpeEn="detienes")),
    ("pero", S("zancadas", "OTRA VEZ.", "cian", cara="serio", dia=2, t=[0, 5])),
    ("tus piernas", E("musculo", "PIERNAS Y GLÚTEOS DESPIERTAN.", "cian", modo="repara", etiqueta="PIERNAS · FIBRAS REPARADAS")),
    ("dia 30", hoja(30)),
    ("ya no pierdes", S("zancadas", "YA NO PIERDES EL EQUILIBRIO.", cara="tranquilo", dia=30, t=[18, 20])),
    ("ya no te", S("zancadas", "YA NO TE DETIENES.", cara="tranquilo", dia=45, t=[22, 24])),
    ("dia 60", hoja(60)),
    ("tus piernas", S("camina", "CAMINAS MÁS SEGURO.", "oro", rayos=True, cara="sonrisa", dia=60, t=[27, 27])),
    ("dia 100", hoja(100)),
    ("30 zancadas", S("zancadas", "30 SEGUIDAS.", cara="sonrisa", meta=True, dia=100, t=[28, 30])),
] + fin(dict(pose="zancadas", fant="EL MISMO PASILLO.", frase_fant="el mismo"), 10, 30))

H["ahorrar"] = dict(id="Ahorrar100Dias", habito="AHORRAR $1", subtitulo="AL DÍA · 100 DÍAS", grafica="DÓLARES AHORRADOS", cartel="AHORRAR",
    cuenta=dict(fmt="num", ini=0, meta=100, sufijo="/$100", etiqueta="$"), tomas=[
    (None, S("pie", "GUARDAR 1 DÓLAR\nAL DÍA", objeto="alcancia-quieta", cara="serio", dia=1, t=[0, 0])),
    ("durante", S("pie", "DURANTE 100 DÍAS.", objeto="alcancia", rayos=True, dia=1, t=[0, 1], zoom=1.05)),
    ("dia 1", S("pie", "VES ALGO QUE TE GUSTA.", "rojo", objeto="alcancia-quieta", tiembla=0.6, cara="esfuerzo", dia=1, t=[1, 1])),
    ("sacas", E("cerebro", "SACAS LA CARTERA.", "rojo", modo="antojo", etiqueta="CEREBRO · IMPULSO")),
    ("y en la", S("pie", "TE LO GASTAS.", objeto="cartera", cara="rendido", dia=1, t=[1, 0])),
    ("pero", S("pie", "OTRA VEZ.", "cian", objeto="alcancia", cara="serio", dia=2, t=[0, 1])),
    ("tu cerebro", E("cerebro", "APRENDES A ESPERAR.", "cian", modo="calma", etiqueta="CEREBRO · PACIENCIA")),
    ("dia 30", hoja(30)),
    ("30 dolares", S("pie", "$30 GUARDADOS.", objeto="alcancia", cara="sonrisa", dia=30, t=[29, 30])),
    ("ya no", S("pie", "YA NO GASTAS POR IMPULSO.", objeto="alcancia-quieta", cara="tranquilo", dia=45, t=[44, 45])),
    ("dia 60", hoja(60)),
    ("menos", E("cerebro", "MENOS ESTRÉS.\nDUERMES TRANQUILO.", "oro", modo="sueno", etiqueta="CEREBRO · CALMA")),
    ("dia 100", hoja(100)),
    ("100 dolares", S("pie", "$100 AHORRADOS.", objeto="alcancia", cara="sonrisa", meta=True, dia=100, t=[100, 100])),
] + fin(dict(pose="pie", objeto="alcancia", fant="EL MISMO SUELDO.", frase_fant="el mismo"), 0, 100))


def registro():
    hechos = [h for h in H if (RAIZ / f"src/Cuerpo100/{h}-voz.json").exists()]
    var = lambda h: "g_" + h.replace("-", "_")
    lineas = ["// Generado por scripts/cuerpo/enero.py: videos de la serie de enero."]
    lineas += [f'import {var(h)} from "./{h}-voz.json";' for h in hechos]
    lineas += ["", "export const SERIE_ENERO = ["]
    lineas += [f'  {{ id: "{H[h]["id"]}", slug: "{h}-voz", guion: {var(h)} }},' for h in hechos]
    lineas += ["];", ""]
    (RAIZ / "src/Cuerpo100/serieEnero.ts").write_text("\n".join(lineas))
    return hechos


if __name__ == "__main__":
    serie.H = H
    for h in sys.argv[1:] or list(H):
        serie.construir(h)
    print("registrados:", ", ".join(H[h]["id"] for h in registro()))
