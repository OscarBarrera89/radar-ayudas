/** Builds demo/index.html from the downloaded grants. Open it in a browser; no server needed. */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { documentUrl, grantPageUrl } from '../src/bdns/client.ts';
import type { BdnsGrant, GrantsFile } from '../src/bdns/types.ts';

interface ExampleAnswer {
  question: string;
  grantId: string;
  name: string;
  amount: string;
  amountNote: string;
  deadline: string;
  deadlineNote: string;
  requirements: string[];
  documentId: number;
}

const root = new URL('../', import.meta.url);
const readJson = async <T>(path: string) =>
  JSON.parse(await readFile(new URL(path, root), 'utf8')) as T;

const file = await readJson<GrantsFile>('data/grants.json');
const example = await readJson<ExampleAnswer>('data/example-answer.json');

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

const REGION_NAMES: Record<string, string> = { ES: 'Toda España', ES61: 'Andalucía' };
function regionName(raw: string): string {
  const [code = '', name = ''] = raw.trim().split(' - ');
  return REGION_NAMES[code] ?? name.trim();
}

function card(grant: BdnsGrant): string {
  const rules = grant.descripcionBasesReguladoras?.trim();
  const facts = [
    ['Convoca', grant.organo.nivel3 ?? grant.organo.nivel2],
    ['Zona', grant.regiones.map((r) => regionName(r.descripcion)).join(', ')],
    ['Sector', grant.sectores.map((s) => s.descripcion.trim()).join(', ')],
    ['Dinero total', grant.presupuestoTotal === null ? '' : euros.format(grant.presupuestoTotal)],
  ].filter(([, value]) => value);
  const end = grant.fechaFinSolicitud ?? '';
  return `<li class="grant" data-start="${escape(grant.fechaInicioSolicitud ?? '')}" data-end="${escape(end)}">
  <p class="when"><b class="status"></b> <span>${end ? `Hasta el ${longDate(end)}` : ''}</span></p>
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
.question { margin:28px 0 0 auto; width:fit-content; max-width:85%; background:var(--green); color:#fff; padding:14px 18px; border-radius:16px 16px 4px 16px; font-size:19px; }
.answer { background:#fff; border:1px solid var(--line); border-radius:4px 16px 16px 16px; padding:22px; margin-top:14px; }
.answer h3 { font-size:22px; margin:0 0 16px; }
.pair { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:20px; margin-bottom:18px; }
.pair strong { display:block; font-size:22px; line-height:1.25; } .pair p { font-size:15px; margin:4px 0 0; }
.answer ul { margin:4px 0 18px; padding-left:20px; }
.links { display:flex; flex-wrap:wrap; gap:8px 22px; margin:0; }
.note { background:var(--tint); padding:12px 16px; border-radius:8px; margin-top:14px; font-size:15px; }
input { width:100%; font:inherit; padding:12px 14px; border:1px solid #87988f; border-radius:8px; background:#fff; margin:10px 0 6px; }
:focus-visible { outline:3px solid #6db694; outline-offset:2px; }
#list { list-style:none; padding:0; margin:12px 0 0; }
.grant { border-top:1px solid var(--line); padding:20px 0; }
.when { font-size:15px; margin:0; color:var(--soft); } .status { color:var(--green); margin-right:6px; } .closed { color:#9b2c1d; }
.rules { font-size:15px; margin:4px 0 8px; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
dl { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:8px 20px; margin:10px 0; font-size:15px; }
dt { color:var(--soft); } dd { margin:0; overflow-wrap:anywhere; }
footer { border-top:1px solid var(--line); margin-top:40px; padding-top:20px; padding-bottom:48px; font-size:14px; color:var(--soft); }
</style>
</head>
<body>
<header>
  <h1>Radar de ayudas</h1>
  <p class="soft">Preguntas con tus palabras. Te dice qué ayudas públicas puedes pedir y te lleva a la fuente oficial.</p>
</header>
<main>
  <section aria-label="Ejemplo de respuesta">
    <p class="question">${escape(example.question)}</p>
    <div class="answer">
      <h3>${escape(example.name)}</h3>
      <div class="pair">
        <div>Te darían<strong>${escape(example.amount)}</strong><p class="soft">${escape(example.amountNote)}</p></div>
        <div>Cuándo se pide<strong>${escape(example.deadline)}</strong><p class="soft">${escape(example.deadlineNote)}</p></div>
      </div>
      <b>Qué te piden</b>
      <ul>${example.requirements.map((r) => `<li>${escape(r)}</li>`).join('')}</ul>
      <p class="links"><a href="${documentUrl(example.documentId)}">Descargar el documento oficial</a>
      <a href="${grantPageUrl(example.grantId)}" target="_blank" rel="noopener">Ver la ficha oficial</a></p>
    </div>
    <p class="note"><b>Esto es un ejemplo.</b> La ayuda es real, pero la respuesta está preparada a mano. Así contestará el radar cuando la IA esté conectada.</p>
  </section>
  <section>
    <h2>${file.grants.length} ayudas reales, tal como se publican</h2>
    <p class="soft">Para autónomos y pequeñas empresas de Andalucía. Los títulos son los oficiales: cuesta saber de qué va cada una, y eso es lo que resolverá el radar.</p>
    <label for="search">Buscar en estas ayudas</label>
    <input id="search" type="search" placeholder="Por ejemplo: música, empleo, Jaén">
    <p class="soft" id="count" role="status"></p>
    <ul id="list">
${file.grants.map(card).join('\n')}
    </ul>
    <p class="note">«Dinero total» es lo que hay para repartir entre todos, no lo que recibe cada uno. Puede quedar alguna ayuda que ya tenga destinatario: la base de datos no lo indica.</p>
  </section>
</main>
<footer>${escape(file.source)}. Descargado el ${longDate(file.downloadedAt.slice(0, 10))}. Proyecto personal, sin relación con la Administración. Comprueba siempre los datos en la fuente oficial.</footer>
<script>
const plain = (text) => text.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const cards = [...document.querySelectorAll('.grant')].map((el) => ({ el, text: plain(el.textContent) }));
for (const { el } of cards) {
  const { start, end } = el.dataset;
  const status = el.querySelector('.status');
  const closed = end && end < today;
  status.classList.toggle('closed', Boolean(closed));
  status.textContent = closed ? 'Cerrada'
    : start > today ? 'Abre el ' + new Date(start + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })
    : start ? 'Abierta' : 'Fecha de inicio sin indicar';
}
const search = document.getElementById('search');
function filter() {
  const words = plain(search.value).split(/\\s+/).filter(Boolean);
  let shown = 0;
  for (const { el, text } of cards) {
    el.hidden = !words.every((word) => text.includes(word));
    if (!el.hidden) shown++;
  }
  document.getElementById('count').textContent = shown ? shown + (shown === 1 ? ' ayuda' : ' ayudas') : 'Ninguna ayuda coincide. Prueba con otra palabra.';
}
search.addEventListener('input', filter);
filter();
</script>
</body>
</html>
`;

await mkdir(new URL('demo/', root), { recursive: true });
await writeFile(new URL('demo/index.html', root), html);
console.log('Created demo/index.html');
