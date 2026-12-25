# Especificación: Radar de ayudas

Actualizada el 2026-12-25.

## Problema

Hay muchas ayudas públicas, y cada una está en un sitio distinto. Los textos son largos y difíciles, así que mucha gente pierde algo que podría pedir.

## Qué hace

1. Eliges un tema: vivienda, estudios, transporte, mayores, o autónomos y empresas. También puedes verlo todo.
2. Preguntas con tus palabras: «Tengo 29 años y busco piso de alquiler. ¿Qué puedo pedir?»
3. El radar responde con lo que encaja: qué te dan, el plazo, quién puede pedirlo, cómo se pide y el enlace a la fuente oficial.

**Ayuda** no es solo dinero. También cuentan los pisos protegidos, las tarjetas y los descuentos.

Elegir tema hace que la IA lea menos textos. Así acierta más, y cada pregunta sale más barata y rápida.

## Para quién es

Para cualquier persona, y también para autónomos y pequeñas empresas.

## Primera versión

Incluye:

- Un municipio de prueba: **Alcalá de Guadaíra** (Sevilla). Entra lo que ofrecen el Ayuntamiento, la Diputación, la Junta y el Estado a quien vive allí.
- Los cinco temas, empezando por vivienda.
- Una pregunta, una respuesta, con enlaces a la fuente.
- Una página web muy sencilla. Puede ser fea.

Más adelante:

- Más municipios.
- Avisos por correo cuando salga algo nuevo.
- Un servidor MCP, para que otros asistentes de IA puedan usar el radar.

No incluye: rellenar o enviar solicitudes, ni dar asesoramiento legal.

## Reglas de las respuestas

1. Cada dato de una ayuda enlaza con su fuente oficial.
2. Si no encuentra ninguna ayuda que encaje, lo dice. Nunca se la inventa.
3. Si falta un dato en la fuente, la respuesta dice que falta.
4. Una ayuda cerrada nunca se presenta como abierta.
5. Si el dinero ya tiene destinatario, no se ofrece como algo que se pueda pedir.
6. Si no se conoce la fecha de cierre, lo dice. No da por abierta una ayuda sin saberlo.

## Cómo se evita que la IA se invente datos

- Lee el documento oficial completo, no solo el título.
- Tiene que copiar frases literales que apoyen lo que dice. El programa busca esas frases en el documento. Si falta alguna, la explicación no se enseña.
- Si el documento está escaneado, las frases no se pueden comprobar. Tampoco se enseña hasta revisarla.
- Las fechas y los enlaces salen de la base de datos oficial siempre que los tenga, no de la IA.
- Que las frases existan no garantiza que el resumen sea correcto. Por eso hacen falta también las preguntas de prueba.

## Gasto en IA

Cada ejecución explica cinco ayudas y para antes de pasar de un dólar, según un cálculo aproximado. Los dos límites se pueden cambiar. Se puede ver el coste aproximado antes, sin gastar nada.

## Fuentes de datos

**Webs oficiales de cada administración**: la Junta y VIVE Alcalá, la empresa municipal de vivienda. Los pisos protegidos no están en la base de datos de subvenciones, y las tarjetas tampoco las hemos encontrado ahí. Por ahora se resumen a mano en `data/aids.json`, con su fuente y la fecha en que se comprobaron. Cada web es distinta, y la de VIVE Alcalá no tiene canal de noticias automático (RSS).

**Base de Datos Nacional de Subvenciones (BDNS)**: para subvenciones y becas. API pública en JSON, sin clave.

- Dirección: `https://www.infosubvenciones.es/bdnstrans/api`
- `/convocatorias/busqueda` busca. `/convocatorias?numConv=` devuelve una ayuda. `/convocatorias/documentos?idDocumento=` descarga un documento.
- Filtros que funcionan: `regiones` (Andalucía es 63; sus provincias, de 64 a 71), `tiposBeneficiario` (1 es personas sin negocio; 3, pymes y autónomos), `finalidad` (8 es vivienda; 10, educación), `tipoAdministracion` (`C` es el Estado), `fechaDesde` y `fechaHasta`.
- Si un parámetro está mal escrito, lo ignora sin avisar y devuelve resultados sin filtrar.
- Si las peticiones van muy seguidas, responde con un error 429. No hemos encontrado el límite publicado. Vamos de una en una y con pausa.

**Boletín Oficial del Estado (BOE)**: para más adelante. `https://www.boe.es/datosabiertos/api/boe/sumario/{AAAAMMDD}` devuelve el sumario del día en JSON.

### Cómo son los datos

- Cantidad: 1.030 ayudas de Andalucía y sus provincias, y 481 del Estado (pymes y autónomos, 2026 hasta hoy). Los dos grupos pueden solaparse.
- Muchas ayudas son **nominativas**: ya tienen destinatario, aunque figuren con el plazo abierto. No hay un campo que lo diga. Ahora las quitamos por el título, y alguna se escapa.
- El tipo «concesión directa» no sirve para descartar: la ayuda de la Junta para nuevos autónomos lo es, y se puede pedir.
- Muchos títulos no dicen nada, como «Línea 4.c)». Para saber de qué van hay que leer las bases o el PDF. Ahí es donde aporta la IA.
- El importe por persona no viene en la ficha, solo el presupuesto total. En el ejemplo que hemos mirado, está en el PDF.

### Condiciones de uso de la BDNS

Su [aviso legal](https://www.infosubvenciones.es/bdnstrans/GE/es/avisolegal) permite reutilizar los datos, también con fines comerciales. Entre las condiciones:

- Citar la fuente: «Origen de los datos: Intervención General de la Administración del Estado».
- Indicar la fecha de actualización, si figura en el original.
- No cambiar el sentido de la información.
- No dar a entender que la Administración participa o apoya el proyecto.
- Los datos personales tienen límites propios. No usamos los datos de quienes reciben las ayudas.

## Estará terminada cuando

- Una pregunta sobre vivienda en Alcalá reciba una respuesta útil, con enlaces oficiales que funcionen.
- Haya 20 preguntas de prueba con respuesta conocida, se comprueben solas en cada cambio y publiquemos la nota.
- Cualquiera pueda arrancar el proyecto siguiendo el README.
