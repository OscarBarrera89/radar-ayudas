# Plan: primera versión

Una tarea, una rama, un pull request. Tamaños: S = 20 min, M = 1 h, L = 2 h.

Objetivo: una primera versión que funcione de punta a punta en unas dos semanas de ratos sueltos.

## Etapa 1: algo que funcione

- [x] 1. (S) Crear el repositorio público con el README y estos documentos.
- [x] 2. (M) Descargar 20 ayudas reales de la BDNS, guardarlas y enseñarlas en una página.
- [x] 3. (M) Elegir tema, con ayudas de todo tipo para Alcalá de Guadaíra.
- [ ] 4. (M) Que Claude lea los documentos oficiales y los resuma como las ayudas de `data/aids.json`. Programado y probado con respuestas simuladas; falta ejecutarlo con la IA de verdad y revisar el resultado.
- [ ] 5. (M) Hacer una pregunta dentro de un tema y recibir una respuesta con enlaces oficiales.

## Etapa 2: una aplicación de verdad

- [ ] 6. (L) Proyecto NestJS con arquitectura hexagonal; pasar ahí el código de la etapa 1, con pruebas.
- [ ] 7. (M) PostgreSQL con pgvector en Docker; guardar las ayudas.
- [ ] 8. (L) Cargar todas las ayudas que sirven en Alcalá, con sus PDF.
- [ ] 9. (M) Leer solas las novedades de VIVE Alcalá y de la Junta.
- [ ] 10. (M) Buscar por significado y por filtros (tema, plazo, quién puede pedirla).
- [ ] 11. (M) Página web para hacer preguntas.

## Etapa 3: demostrar que funciona

- [ ] 12. (M) 20 preguntas de prueba con respuesta conocida.
- [ ] 13. (M) Pasar las pruebas y las evaluaciones en cada cambio (CI).
- [ ] 14. (S) Medir los tokens y el coste de cada pregunta.

## Más adelante

- Publicar en AWS.
- Servidor MCP.
- Más municipios, avisos por correo y BOE.
