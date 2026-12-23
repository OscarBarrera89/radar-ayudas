# Radar de ayudas

Pregunta con tus palabras qué ayudas y subvenciones públicas puedes pedir, y recibe una respuesta con enlaces a la fuente oficial.

> «Tengo una peluquería en Sevilla. ¿Qué puedo pedir?»

**Estado:** recién empezado. Ya descarga ayudas reales y las enseña en una página. Todavía no responde preguntas.

La primera versión es para autónomos y pequeñas empresas de Andalucía. Usa los datos públicos de la Base de Datos Nacional de Subvenciones (BDNS).

## Pruébalo

Necesitas Node 22.18 o posterior.

```
npm install
npm run download   # descarga 20 ayudas reales (medio minuto)
npm run page       # crea demo/index.html; ábrelo en el navegador
```

## Tecnología prevista

TypeScript, NestJS, PostgreSQL con pgvector, la API de Claude, Docker y AWS.

## Documentación

[Especificación](docs/spec.md) y [plan de trabajo](docs/plan.md).

## Datos

Origen de los datos: Intervención General de la Administración del Estado. Este proyecto no tiene relación con ella ni cuenta con su respaldo. Comprueba siempre los datos en la fuente oficial antes de pedir una ayuda.
