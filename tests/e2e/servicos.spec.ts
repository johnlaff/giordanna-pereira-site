import { expect, test } from '@playwright/test';
import { hero, rotuloDaConversa } from '../../src/config.ts';
import { conversaNoWhatsApp } from '../../src/contato/conversa.ts';
import { rotaDoServico } from '../../src/rotas.ts';
import { blocosDoServico, paginaDeServicos, servicos } from '../../src/servicos.ts';
import { errosDeJsonLd } from '../schema-org.ts';

test('o hero da home diz o que ela faz, com a conversa e os serviços ao lado', async ({ page }) => {
  await page.goto('/');
  const conteudo = page.locator('.hero-content');
  await expect(conteudo.locator('.hero-sub')).toHaveText(hero.subtitulo);
  await expect(conteudo.getByRole('link', { name: rotuloDaConversa })).toHaveAttribute(
    'href',
    conversaNoWhatsApp(hero.mensagem),
  );
  await expect(conteudo.getByRole('link', { name: 'Ver serviços' })).toHaveAttribute(
    'href',
    '/servicos',
  );
});

for (const rota of ['/', '/servicos'])
  test(`${rota} lista os Serviços, cada um com o link da sua página`, async ({ page }) => {
    await page.goto(rota);
    const links = page.locator('.servicos a');
    await expect(links).toHaveCount(servicos.length);
    for (const [i, { nome, resumo, slug }] of servicos.entries()) {
      await expect(links.nth(i)).toHaveAttribute('href', rotaDoServico(slug));
      await expect(links.nth(i).getByRole('heading')).toHaveText(nome);
      await expect(links.nth(i)).toContainText(resumo);
    }
  });

test('a lista de Serviços fica marcada no menu e explica como um trabalho começa', async ({
  page,
}) => {
  await page.goto('/servicos');
  await expect(page.locator('.nav a[aria-current="page"]')).toHaveText('Serviços');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(paginaDeServicos.titulo);
  await expect(page.locator('.etapas h3')).toHaveText(
    paginaDeServicos.comoComeca.etapas.map(({ titulo }) => titulo),
  );
});

for (const servico of servicos) {
  const rota = rotaDoServico(servico.slug);

  test(`${rota} diz o que o cliente recebe, como funciona e responde às dúvidas`, async ({
    page,
  }) => {
    await page.goto(rota);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(servico.nome);
    await expect(page.locator('.lead')).toHaveText(servico.apresentacao);
    await expect(page.locator('.entrega li')).toHaveText([...servico.entrega]);
    await expect(page.locator('.etapas h3')).toHaveText(servico.etapas.map((e) => e.titulo));
    await expect(page.locator('.para-quem li')).toHaveText([...servico.paraQuem]);
    await expect(page.locator('.pergunta h3')).toHaveText(servico.perguntas.map((p) => p.pergunta));
    // A lista do pé leva aos outros Serviços, e não ao que já está aberto.
    const outros = page.locator('.outros');
    await expect(outros.getByRole('heading', { level: 2 })).toHaveText(blocosDoServico.outros);
    await expect(outros.locator('a')).toHaveCount(servicos.length - 1);
    await expect(outros.locator(`a[href="${rota}"]`)).toHaveCount(0);
  });

  test(`${rota} abre a conversa com a mensagem do Serviço, no alto e no fim`, async ({ page }) => {
    await page.goto(rota);
    const conversas = page.locator('main').getByRole('link', { name: rotuloDaConversa });
    await expect(conversas).toHaveCount(2);
    for (const conversa of await conversas.all())
      await expect(conversa).toHaveAttribute('href', conversaNoWhatsApp(servico.mensagem));
  });

  test(`${rota} mostra os Projetos do tipo e leva à página de cada um`, async ({ page }) => {
    await page.goto(rota);
    const destinos = await page
      .locator('.grade .card')
      .evaluateAll((cards) => cards.map((card) => card.getAttribute('href')));
    expect(destinos).toEqual(servico.projetos.map((slug) => `/projetos/${slug}`));
  });

  test(`${rota} se descreve como Service válido, sem preço`, async ({ request }) => {
    const html = await (await request.get(rota)).text();
    const [json] = [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)];
    const dados = JSON.parse(json?.[1] ?? '{}') as Record<string, unknown>;
    expect(errosDeJsonLd(dados)).toEqual([]);
    expect(dados['@type']).toBe('Service');
    expect(dados).not.toHaveProperty('offers');
  });
}
