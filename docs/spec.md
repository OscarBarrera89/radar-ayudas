# Spec: Radar de ayudas

Status: draft, waiting for review · 2026-12-23

## Problem

Spain publishes thousands of public grants every year. The texts are long and hard to read, so people miss money they could apply for.

## What it does

You ask a question in plain language:

> "I run a hair salon in Seville. What can I apply for?"

The radar answers with the grants that fit. For each one it gives the amount, the deadline, who can apply, the region, and a link to the official source.

## Who it is for

Everyone: freelancers and small businesses, individuals, and non-profits. We start with **freelancers and small businesses**, and check the answers for them first.

## First version

In scope:

- Grants registered in 2026 for freelancers and small businesses in **Andalusia**, plus those from the national government.
- One question, one answer, with citations.
- A very simple web page. It can be ugly.

Later:

- The rest of Spain, individuals and non-profits.
- A list with filters, and email alerts.
- An MCP server, so AI assistants can use the radar.

Out of scope: filling in or sending applications, and legal advice.

## Rules for the answers

1. Every fact about a grant links to its official source.
2. If the radar does not find a grant that fits, it says so. It never makes one up.
3. If a fact is missing from the source, the answer says it is missing.
4. Closed grants are never presented as open.
5. Grants given directly to a named organisation are not offered as something anyone can apply for.

## Data sources (checked on 2026-12-23)

**National Grants Database (BDNS)**: main source. Public JSON API, no key needed.

- Base URL: `https://www.infosubvenciones.es/bdnstrans/api`
- `/convocatorias/busqueda` searches; `/convocatorias?numConv=` returns one grant.
- Filters that work: `regiones` (Andalusia is 63, its provinces are 64-71), `tiposBeneficiario` (3 is small businesses and freelancers), `tipoAdministracion` (`C` is national), `fechaDesde` and `fechaHasta`.
- Unknown parameters are ignored without an error, so a typo returns unfiltered results.

**Official State Gazette (BOE)**: second source, for later. `https://www.boe.es/datosabiertos/api/boe/sumario/{YYYYMMDD}` returns the daily summary as JSON.

### What the data looks like

- Size: 1,030 grants for Andalusia and its provinces, and 481 from the national government (small businesses and freelancers, 2026 so far). The two groups may overlap.
- In the 50 most recent for Andalusia, all have documents attached. 43 have an end date; the other 7 describe the deadline only as text. This is where the LLM helps.
- 27 of those 50 are marked as direct awards ("concesión directa"). Some may still accept applications, so we must check before excluding them.

### Open points

- Read the legal notice on reusing BDNS data before publishing anything.
- Find out the API rate limits. Until then, make few requests and store the results.

## Done when

- The hair salon question gets a useful answer with working official links.
- A set of 20 test questions with known answers runs in CI, and we publish the score.
- Someone can start the project by following the README.
