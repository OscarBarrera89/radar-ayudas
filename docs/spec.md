# Especificación: Radar de ayudas

Actualizada el 2026-12-23.

## Problema

España publica miles de ayudas públicas cada año. Los textos son largos y difíciles, así que mucha gente pierde dinero que podría pedir.

## Qué hace

Preguntas con tus palabras:

> «Tengo una peluquería en Sevilla. ¿Qué puedo pedir?»

El radar responde con las ayudas que encajan. De cada una dice el importe, el plazo, quién puede pedirla, la zona y el enlace a la fuente oficial.

## Para quién es

Para todos: autónomos y pequeñas empresas, particulares y asociaciones. Empezamos por **autónomos y pequeñas empresas**, y comprobamos primero sus respuestas.

## Primera versión

Incluye:

- Ayudas registradas en 2026 para autónomos y pequeñas empresas de **Andalucía**, más las del Estado.
- Una pregunta, una respuesta, con enlaces a la fuente.
- Una página web muy sencilla. Puede ser fea.

Más adelante:

- El resto de España, particulares y asociaciones.
- Una lista con filtros y avisos por correo.
- Un servidor MCP, para que otros asistentes de IA puedan usar el radar.

No incluye: rellenar o enviar solicitudes, ni dar asesoramiento legal.

## Reglas de las respuestas

1. Cada dato de una ayuda enlaza con su fuente oficial.
2. Si no encuentra ninguna ayuda que encaje, lo dice. Nunca se la inventa.
3. Si falta un dato en la fuente, la respuesta dice que falta.
4. Una ayuda cerrada nunca se presenta como abierta.
5. Si el dinero ya tiene destinatario, no se ofrece como algo que se pueda pedir.

## Fuentes de datos (comprobadas el 2026-12-23)

**Base de Datos Nacional de Subvenciones (BDNS)**: la principal. API pública en JSON, sin clave.

- Dirección: `https://www.infosubvenciones.es/bdnstrans/api`
- `/convocatorias/busqueda` busca. `/convocatorias?numConv=` devuelve una ayuda. `/convocatorias/documentos?idDocumento=` descarga un documento.
- Filtros que funcionan: `regiones` (Andalucía es 63; sus provincias, de 64 a 71), `tiposBeneficiario` (3 es pymes y autónomos), `tipoAdministracion` (`C` es el Estado), `fechaDesde` y `fechaHasta`.
- Si un parámetro está mal escrito, lo ignora sin avisar y devuelve resultados sin filtrar.
- Si las peticiones van muy seguidas, responde con un error 429. No hemos encontrado el límite publicado. Vamos de una en una y con pausa.

**Boletín Oficial del Estado (BOE)**: la segunda, para más adelante. `https://www.boe.es/datosabiertos/api/boe/sumario/{AAAAMMDD}` devuelve el sumario del día en JSON.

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

- La pregunta de la peluquería reciba una respuesta útil, con enlaces oficiales que funcionen.
- Haya 20 preguntas de prueba con respuesta conocida, se comprueben solas en cada cambio y publiquemos la nota.
- Cualquiera pueda arrancar el proyecto siguiendo el README.
