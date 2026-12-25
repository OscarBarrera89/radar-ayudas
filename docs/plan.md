# Plan: primera versión

Una tarea, una rama, un pull request. Tamaños: S = 20 min, M = 1 h, L = 2 h.

Objetivo: una primera versión que funcione de punta a punta en unas dos semanas de ratos sueltos.

## Etapa 1: algo que funcione

- [x] 1. (S) Crear el repositorio público con el README y estos documentos.
- [x] 2. (M) Descargar 20 ayudas reales de la BDNS, guardarlas y enseñarlas en una página.
- [ ] 3. (M) Sacar con Claude el importe, el plazo, quién puede pedirla y la zona, leyendo los PDF.
- [ ] 4. (M) Hacer una pregunta y recibir una respuesta con enlaces oficiales, usando esas 20 ayudas.

## Etapa 2: una aplicación de verdad

- [ ] 5. (L) Proyecto NestJS con arquitectura hexagonal; pasar ahí el código de la etapa 1, con pruebas.
- [ ] 6. (M) PostgreSQL con pgvector en Docker; guardar las ayudas.
- [ ] 7. (L) Cargar todas las ayudas de Andalucía y del Estado, con sus PDF.
- [ ] 8. (M) Buscar por significado y por filtros (zona, plazo, quién puede pedirla).
- [ ] 9. (M) Página web para hacer preguntas.

## Etapa 3: demostrar que funciona

- [ ] 10. (M) 20 preguntas de prueba con respuesta conocida.
- [ ] 11. (M) Pasar las pruebas y las evaluaciones en cada cambio (CI).
- [ ] 12. (S) Medir los tokens y el coste de cada pregunta.

## Más adelante

- Publicar en AWS.
- Servidor MCP.
- Resto de España, particulares, asociaciones, filtros, avisos por correo y BOE.
