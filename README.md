# Radar de ayudas

Elige un tema, pregunta con tus palabras y descubre qué ayudas públicas puedes pedir, con enlaces a la fuente oficial. No solo dinero: también pisos protegidos, tarjetas y descuentos.

> «Tengo 29 años y busco piso de alquiler. ¿Qué puedo pedir?»

**Estado:** recién empezado. Ya enseña ayudas reales por temas en una página. Todavía no responde preguntas.

La primera versión se prueba en un municipio, Alcalá de Guadaíra (Sevilla). Usa la Base de Datos Nacional de Subvenciones (BDNS) y las webs oficiales de la Junta y de la empresa municipal de vivienda.

## Pruébalo

Necesitas Node 22.18 o posterior.

```
npm install
npm run download   # descarga ayudas reales de la BDNS (medio minuto)
npm run explain -- --dry-run   # cuánto costaría resumirlas con IA; no gasta nada
npm run explain    # resume 5 con Claude; necesita una clave (mira .env.example)
npm run page       # crea demo/index.html; ábrelo en el navegador
```

## Tecnología prevista

TypeScript, NestJS, PostgreSQL con pgvector, la API de Claude, Docker y AWS.

## Documentación

[Especificación](docs/spec.md) y [plan de trabajo](docs/plan.md).

## Datos

Origen de los datos: Intervención General de la Administración del Estado. Este proyecto no tiene relación con ella ni cuenta con su respaldo. Comprueba siempre los datos en la fuente oficial antes de pedir una ayuda.
