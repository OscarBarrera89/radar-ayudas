import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  coversAlcala,
  isNearAlcala,
  isNominative,
  mayBeAvailable,
  mentionsSmallBusiness,
  removeRepeated,
} from './select.ts';
import type { BdnsGrant } from './types.ts';

test('detects grants that already have a recipient', () => {
  assert.equal(isNominative('SUBV NOM AYTO SETENIL - MARQUESINA'), true);
  assert.equal(isNominative('SUBVENCIÓN NOMINATIVA AYTO EL GASTOR'), true);
  assert.equal(isNominative('Convenio colaboración UNED'), true);
  assert.equal(isNominative('Concesión directa de una subvención a la sociedad X'), true);
});

test('keeps grants that anyone can apply for', () => {
  assert.equal(isNominative('Ayudas a la contratación Talento Joven'), false);
  assert.equal(isNominative('Subvenciones para autónomos y nombramientos'), false);
});

test('"Comunidad Autónoma" is not about freelancers', () => {
  assert.equal(mentionsSmallBusiness('Ayudas de la Comunidad Autónoma de Andalucía'), false);
  assert.equal(mentionsSmallBusiness('Fom.Trab.Aut. L.2 I.Activ'), true);
});

test('the last day still counts as available', () => {
  const grant = (end: string) => ({ fechaFinSolicitud: end }) as BdnsGrant;
  assert.equal(mayBeAvailable(grant('2026-12-23'), '2026-12-23'), true);
  assert.equal(mayBeAvailable(grant('2026-12-22'), '2026-12-23'), false);
});

test('a deadline written in words is kept only while it is recent', () => {
  const grant = (registered: string, textFin: string | null) =>
    ({ fechaFinSolicitud: null, fechaRecepcion: registered, textFin }) as BdnsGrant;
  assert.equal(mayBeAvailable(grant('2026-12-16', 'Un mes'), '2026-12-25'), true);
  assert.equal(mayBeAvailable(grant('2026-09-01', 'Un mes'), '2026-12-25'), false);
  assert.equal(mayBeAvailable(grant('2026-12-16', null), '2026-12-25'), false);
});

test('keeps Alcalá, its province, Andalusia and the State, not other towns', () => {
  const near = (nivel1: string, nivel2: string) => isNearAlcala({ nivel1, nivel2 });
  assert.equal(near('LOCAL', 'ALCALÁ DE GUADAÍRA'), true);
  assert.equal(near('LOCAL', 'DIPUTACIÓN PROV. DE SEVILLA'), true);
  assert.equal(near('AUTONOMICA', 'ANDALUCÍA'), true);
  assert.equal(near('ESTADO', 'MINISTERIO DE HACIENDA'), true);
  assert.equal(near('LOCAL', 'HUELVA'), false);
  assert.equal(near('LOCAL', 'ALCALÁ LA REAL'), false);
  assert.equal(near('OTROS', 'CÁMARA DE COMERCIO DE ALMERÍA'), false);
});

test('covers Alcalá: the whole country, the region or its province', () => {
  const grant = (...names: string[]) =>
    ({ regiones: names.map((descripcion) => ({ descripcion })) }) as BdnsGrant;
  assert.equal(coversAlcala(grant('ES - ESPAÑA ')), true);
  assert.equal(coversAlcala(grant('ES43 - EXTREMADURA', 'ES61 - ANDALUCIA')), true);
  assert.equal(coversAlcala(grant('ES618 - Sevilla')), true);
  assert.equal(coversAlcala(grant('ES616 - Jaén')), false);
});

test('removes repeated titles but keeps different lines of one programme', () => {
  const titles = ['Fomento L.2', 'Fomento L.2 bis', 'Línea 2.a)', 'Línea 2.b)', 'línea  2.a)'];
  const result = removeRepeated(titles.map((descripcion) => ({ descripcion })));
  assert.deepEqual(result.map((g) => g.descripcion), ['Fomento L.2', 'Línea 2.a)', 'Línea 2.b)']);
});
