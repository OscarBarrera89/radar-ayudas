import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coversAndalusia, isNominative, isOpenOrUpcoming, mentionsSmallBusiness, removeRepeated } from './select.ts';
import type { BdnsGrant } from './types.ts';

test('detects grants that already have a recipient', () => {
  assert.equal(isNominative('SUBV NOM AYTO SETENIL - MARQUESINA'), true);
  assert.equal(isNominative('SUBVENCIÓN NOMINATIVA AYTO EL GASTOR'), true);
  assert.equal(isNominative('Convenio colaboración UNED'), true);
});

test('keeps grants that anyone can apply for', () => {
  assert.equal(isNominative('Ayudas a la contratación Talento Joven'), false);
  assert.equal(isNominative('Subvenciones para autónomos y nombramientos'), false);
});

test('"Comunidad Autónoma" is not about freelancers', () => {
  assert.equal(mentionsSmallBusiness('Ayudas de la Comunidad Autónoma de Andalucía'), false);
  assert.equal(mentionsSmallBusiness('Fom.Trab.Aut. L.2 I.Activ'), true);
});

test('the last day still counts as open, and no end date does not', () => {
  const grant = (end: string | null) => ({ fechaFinSolicitud: end }) as BdnsGrant;
  assert.equal(isOpenOrUpcoming(grant('2026-12-23'), '2026-12-23'), true);
  assert.equal(isOpenOrUpcoming(grant('2026-12-22'), '2026-12-23'), false);
  assert.equal(isOpenOrUpcoming(grant(null), '2026-12-23'), false);
});

test('covers Andalusia: the whole country, the region or one province', () => {
  const grant = (...names: string[]) =>
    ({ regiones: names.map((descripcion) => ({ descripcion })) }) as BdnsGrant;
  assert.equal(coversAndalusia(grant('ES - ESPAÑA ')), true);
  assert.equal(coversAndalusia(grant('ES43 - EXTREMADURA', 'ES61 - ANDALUCIA')), true);
  assert.equal(coversAndalusia(grant('ES618 - Sevilla')), true);
  assert.equal(coversAndalusia(grant('ES63 - CIUDAD AUTONOMA DE CEUTA')), false);
});

test('removes repeated titles but keeps different lines of one programme', () => {
  const titles = ['Fomento L.2', 'Fomento L.2 bis', 'Línea 2.a)', 'Línea 2.b)', 'línea  2.a)'];
  const result = removeRepeated(titles.map((descripcion) => ({ descripcion })));
  assert.deepEqual(result.map((g) => g.descripcion), ['Fomento L.2', 'Línea 2.a)', 'Línea 2.b)']);
});
