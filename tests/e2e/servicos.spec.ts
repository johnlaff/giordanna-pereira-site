import { expect, test } from '@playwright/test';
import { hero, rotuloDaConversa } from '../../src/config.ts';
import { conversaNoWhatsApp } from '../../src/contato/conversa.ts';
import { gruposDeServicos, paginaDeServicos, servicos } from '../../src/servicos.ts';
import { errosDeJsonLd } from '../schema-org.ts';
import { projetos } from './projetos.ts';

// O site serve a três visitantes ao mesmo tempo: quem contrata um projeto, quem procura parceria
// e quem tem uma vaga (ADR 0020). A home é o portfólio; os Serviços têm uma página própria.

test('o hero leva primeiro aos projetos e, ao lado, à conversa', async ({ page }) => {
  await page.goto('/');
  const caminhos = page.locator('.hero-caminhos a');
  await expect(caminhos).toHaveText([hero.projetos.rotulo, rotuloDaConversa]);
  await expect(caminhos.nth(0)).toHaveAttribute('href', '/projetos');
  await expect(caminhos.nth(1)).toHaveAttribute('href', conversaNoWhatsApp(hero.mensagem));
});

test('a home mostra os três primeiros Projetos da Ordem e o caminho para todos', async ({
  page,
}) => {
  await page.goto('/');
  const destinos = await page
    .locator('main .card')
    .evaluateAll((cards) => cards.map((card) => card.getAttribute('href')));
  expect(destinos).toEqual(projetos.slice(0, 3).map(({ rota }) => rota));
  await expect(page.getByRole('link', { name: 'Ver todos', exact: true })).toHaveAttribute(
    'href',
    '/projetos',
  );
});

test('a página de Serviços diz cada um, para quem é e que Projetos o mostram', async ({ page }) => {
  await page.goto('/servicos');
  await expect(page.locator('.nav a[aria-current="page"]')).toHaveText('Serviços');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(paginaDeServicos.titulo);
  await expect(page.locator('.page-head')).toContainText(paginaDeServicos.atendimento);
  const grupos = page.locator('.grupo');
  await expect(grupos.getByRole('heading', { level: 2 })).toHaveText(
    gruposDeServicos.map(({ titulo }) => titulo),
  );
  for (const [i, grupo] of gruposDeServicos.entries()) {
    const bloco = grupos.nth(i);
    await expect(bloco.locator('dt')).toHaveText(grupo.servicos.map(({ nome }) => nome));
    await expect(bloco.locator('dd')).toHaveText(grupo.servicos.map(({ texto }) => texto));
    const destinos = await bloco
      .locator('.card')
      .evaluateAll((cards) => cards.map((card) => card.getAttribute('href')));
    const naOrdem = projetos.filter(({ slug }) => grupo.projetos.includes(slug));
    expect(naOrdem).toHaveLength(grupo.projetos.length);
    expect(destinos).toEqual(naOrdem.map(({ rota }) => rota));
  }
});

test('os Serviços se descrevem como Service válido, sem preço', async ({ request }) => {
  const html = await (await request.get('/servicos')).text();
  const blocos = [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)];
  expect(blocos).toHaveLength(servicos.length);
  for (const [, json] of blocos) {
    const dados = JSON.parse(json ?? '{}') as Record<string, unknown>;
    expect(errosDeJsonLd(dados)).toEqual([]);
    expect(dados['@type']).toBe('Service');
    expect(dados).not.toHaveProperty('offers');
  }
});
