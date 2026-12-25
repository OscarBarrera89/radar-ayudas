/** Builds demo/index.html: choose a topic and see the aids. Open it in a browser; no server needed. */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { statusOn } from '../src/aids/status.ts';
import { TOPICS, type Aid } from '../src/aids/types.ts';
import { grantPageUrl } from '../src/bdns/client.ts';
import type { GrantsFile } from '../src/bdns/types.ts';
import { canBeShown, isForPeople, type ExplainedGrant } from '../src/explain/explained.ts';

type Grant = GrantsFile['grants'][number];

const root = new URL('../', import.meta.url);
const readJson = async <T>(path: string) =>
  JSON.parse(await readFile(new URL(path, root), 'utf8')) as T;

const aids = await readJson<Aid[]>('data/aids.json');
const file = await readJson<GrantsFile>('data/grants.json');
const byClaude = await readJson<ExplainedGrant[]>('data/explained.json');
const shownByClaude = byClaude.filter(canBeShown).map(({ aid }) => aid);
// Out of the raw list: the ones already explained, and the ones no person can apply for.
const hidden = new Set([
  ...aids.map((aid) => aid.bdnsId),
  ...shownByClaude.map((aid) => aid.bdnsId),
  ...byClaude.filter(({ audience }) => !isForPeople(audience)).map(({ bdnsId }) => bdnsId),
]);
const grants = file.grants.filter((grant) => !hidden.has(grant.codigoBDNS));

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const euros = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
  useGrouping: 'always',
});
const longDate = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

/** The browser reads these attributes to filter, sort and show the status. */
function cardAttributes(topics: string[], opens = '', closes = '', always = false): string {
  return `data-topics="${escape(topics.join(' '))}" data-opens="${escape(opens)}" data-closes="${escape(closes)}"${always ? ' data-always' : ''}`;
}

function aidCard(aid: Aid, author: 'hand' | 'claude'): string {
  return `<li class="aid" ${cardAttributes(aid.topics, aid.opens, aid.closes, aid.always)}>
  <p class="when"><b class="status"></b></p>
  <h3>${escape(aid.title)}</h3>
  <p class="gives">${escape(aid.gives)}</p>
  ${aid.givesNote ? `<p class="soft">${escape(aid.givesNote)}</p>` : ''}
  ${aid.requirements.length ? `<h4>Qué te piden</h4>
  <ul>${aid.requirements.map((r) => `<li>${escape(r)}</li>`).join('')}</ul>` : ''}
  <h4>Cómo se pide</h4>
  <p>${escape(aid.how)}</p>
  ${aid.deadlineNote ? `<p><b>Sobre el plazo:</b> ${escape(aid.deadlineNote)}</p>` : ''}
  <p class="links">${aid.sources.map((s) => `<a href="${escape(s.url)}" target="_blank" rel="noopener">${escape(s.name)}</a>`).join('')}</p>
  <p class="soft checked">${author === 'claude' ? 'Resumen automático hecho con IA' : 'Comprobada'} el ${longDate(aid.checkedAt)}</p>
</li>`;
}

function grantCard(grant: Grant): string {
  const rules = grant.descripcionBasesReguladoras?.trim();
  const facts = [
    ['Convoca', grant.organo.nivel3 ?? grant.organo.nivel2],
    ['Sector', grant.sectores.map((s) => s.descripcion.trim()).join(', ')],
    ['Dinero total', grant.presupuestoTotal === null ? '' : euros.format(grant.presupuestoTotal)],
    ['Plazo', grant.fechaFinSolicitud ? '' : (grant.textFin ?? '')],
  ].filter(([, value]) => value);
  return `<li class="grant" ${cardAttributes([grant.topic], grant.fechaInicioSolicitud ?? '', grant.fechaFinSolicitud ?? '')}>
  <p class="when"><b class="status"></b></p>
  <h3>${escape(grant.descripcion)}</h3>
  ${rules && rules !== grant.descripcion.trim() ? `<p class="rules">${escape(rules)}</p>` : ''}
  <dl>${facts.map(([name, value]) => `<div><dt>${name}</dt><dd>${escape(value ?? '')}</dd></div>`).join('')}</dl>
  <a href="${grantPageUrl(encodeURIComponent(grant.codigoBDNS))}" target="_blank" rel="noopener">Ver la ficha oficial</a>
</li>`;
}

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Radar de ayudas</title>
<style>
:root { --ink:#14231d; --soft:#52635b; --line:#d5ded9; --green:#00693e; --tint:#e9f3ee; --bg:#f7f9f8; }
* { box-sizing:border-box; }
body { margin:0; background:var(--bg); color:var(--ink); font:17px/1.5 "Segoe UI",system-ui,sans-serif; }
main,header,footer { max-width:860px; margin:0 auto; padding:0 20px; }
header { padding-top:44px; }
h1 { font-size:clamp(30px,6vw,44px); line-height:1.1; letter-spacing:-.02em; margin:0 0 8px; }
h2 { font-size:25px; line-height:1.2; margin:52px 0 6px; }
h3 { font-size:18px; line-height:1.35; margin:4px 0; overflow-wrap:anywhere; }
p { margin:0 0 12px; } a { color:var(--green); font-weight:600; }
.soft,.rules { color:var(--soft); }
.note { background:var(--tint); padding:12px 16px; border-radius:8px; margin-top:14px; font-size:15px; }
input { width:100%; font:inherit; padding:12px 14px; border:1px solid #87988f; border-radius:8px; background:#fff; margin:10px 0 6px; }
:focus-visible { outline:3px solid #6db694; outline-offset:2px; }
.topics { display:flex; flex-wrap:wrap; gap:10px; margin:14px 0 0; }
.topics button { font:inherit; font-weight:600; min-height:46px; padding:10px 18px; border:1px solid #87988f; border-radius:8px; background:#fff; color:var(--ink); cursor:pointer; }
.topics button:hover { border-color:var(--green); }
.topics button[aria-pressed=true] { background:var(--green); border-color:var(--green); color:#fff; }
label { display:block; margin-top:22px; }
[hidden] { display:none !important; }
.list { list-style:none; padding:0; margin:12px 0 0; }
.aid { background:#fff; border:1px solid var(--line); border-radius:10px; padding:20px 22px; margin-bottom:14px; }
.aid h3 { font-size:20px; margin:6px 0 10px; } .gives { font-size:22px; font-weight:700; line-height:1.25; margin:0 0 2px; }
.aid ul { margin:2px 0 14px; padding-left:20px; } .aid h4 { font-size:17px; margin:14px 0 0; }
.links { display:flex; flex-wrap:wrap; gap:6px 22px; margin:0; } .checked { font-size:14px; margin:10px 0 0; }
.grant { border-top:1px solid var(--line); padding:20px 0; }
.when { font-size:15px; margin:0; color:var(--soft); } .status { color:var(--green); margin-right:6px; } .status.closed { color:#9b2c1d; } .status.unknown { color:#7a5200; }
.rules { font-size:15px; margin:4px 0 8px; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
dl { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:8px 20px; margin:10px 0; font-size:15px; }
dt { color:var(--soft); } dd { margin:0; overflow-wrap:anywhere; }
footer { border-top:1px solid var(--line); margin-top:40px; padding-top:20px; padding-bottom:48px; font-size:14px; color:var(--soft); }
</style>
</head>
<body>
<header>
  <h1>¿Qué ayuda buscas?</h1>
  <p class="soft">Ayudas públicas para vivir en Alcalá de Guadaíra: dinero, pisos protegidos, tarjetas y descuentos.</p>
</header>
<main>
  <div class="topics" role="group" aria-label="Tema">
    ${TOPICS.map((t) => `<button type="button" data-topic="${t.id}" aria-pressed="false">${t.label}</button>`).join('\n    ')}
    <button type="button" data-topic="" aria-pressed="true">Ver todo</button>
  </div>
  <label for="search">Buscar una palabra</label>
  <input id="search" type="search" placeholder="Por ejemplo: alquiler, beca, tarjeta">
  <p class="soft" id="count" role="status"></p>
  <section>
    <h2>Explicadas</h2>
    <p class="soft">Resumidas a partir de la fuente oficial. Si el resumen es automático, lo pone al final.</p>
    <ul class="list">
${[...aids.map((aid) => aidCard(aid, 'hand')), ...shownByClaude.map((aid) => aidCard(aid, 'claude'))].join('\n')}
    </ul>
  </section>
  <section>
    <h2>Recién publicadas, sin explicar</h2>
    <p class="soft">Descargadas de la base de datos oficial, con su título original. Algunas pueden ser para entidades o tener ya destinatario. «Dinero total» es lo que se reparte entre todos.</p>
    <ul class="list">
${grants.map(grantCard).join('\n')}
    </ul>
  </section>
</main>
<footer>${escape(file.source)}, Junta de Andalucía y VIVE Alcalá. Base de datos descargada el ${longDate(file.downloadedAt.slice(0, 10))}. Proyecto personal, sin relación con la Administración. No están todas las ayudas que existen. Comprueba siempre los datos en la fuente oficial.</footer>
<script>
${statusOn.toString()}
const ORDER = ['open', 'always', 'upcoming', 'unknown', 'closed'];
const plain = (text) => text.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
const day = (date) => new Date(date + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });

const cards = [...document.querySelectorAll('.aid, .grant')].map((el) => {
  const { opens, closes, topics } = el.dataset;
  const status = statusOn(today, opens, closes, 'always' in el.dataset);
  const label = el.querySelector('.status');
  label.classList.add(status);
  label.textContent = {
    open: 'Abierta hasta el ' + day(closes),
    upcoming: 'Abre el ' + day(opens) + (closes ? ' y cierra el ' + day(closes) : ''),
    always: 'Se puede pedir todo el año',
    unknown: 'Fecha de cierre sin confirmar',
    closed: 'Cerrada desde el ' + day(closes),
  }[status];
  return { el, status, date: status === 'upcoming' ? opens : closes, topics: topics.split(' '), text: plain(el.textContent) };
});
cards.sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || a.date.localeCompare(b.date));
for (const { el } of cards) el.parentElement.append(el);

const search = document.getElementById('search');
const buttons = [...document.querySelectorAll('[data-topic]')];
let topic = '';
function show() {
  const words = plain(search.value).split(/\\s+/).filter(Boolean);
  let shown = 0;
  for (const card of cards) {
    const match = (!topic || card.topics.includes(topic)) && words.every((word) => card.text.includes(word));
    card.el.hidden = !match;
    if (match) shown++;
  }
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.topic === topic));
  for (const section of document.querySelectorAll('section')) section.hidden = !section.querySelector('li:not([hidden])');
  document.getElementById('count').textContent = shown ? shown + (shown === 1 ? ' ayuda' : ' ayudas') : 'No hay ninguna con esa búsqueda. Prueba con otra palabra u otro tema.';
}
function readTopic() {
  const wanted = location.hash.slice(1);
  topic = buttons.some((button) => button.dataset.topic === wanted) ? wanted : '';
  show();
}
for (const button of buttons) button.addEventListener('click', () => { location.hash = button.dataset.topic; });
search.addEventListener('input', show);
addEventListener('hashchange', readTopic);
readTopic();
</script>
</body>
</html>
`;

await mkdir(new URL('demo/', root), { recursive: true });
await writeFile(new URL('demo/index.html', root), html);
console.log(`Created demo/index.html with ${aids.length + shownByClaude.length} explained aids and ${grants.length} grants`);
