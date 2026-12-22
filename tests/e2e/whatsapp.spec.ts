import { expect, test, type Page } from '@playwright/test';
import { cta, ctaDoProjeto, rotuloDaConversa } from '../../src/config.ts';
import { conversaNoWhatsApp } from '../../src/contato/conversa.ts';
import { projetos } from './projetos.ts';

// O caminho até a conversa no WhatsApp e a contagem de cliques nele (ADR 0019). A conversa é
// com um domínio de fora, que a suíte não visita: o `wa.me` responde uma página vazia.

const primeiro = projetos[0]!;

/** Abre a página e devolve os avisos de clique que ela mandar ao Worker, com o status. */
const abrir = async (page: Page, rota: string) => {
  const avisos: string[] = [];
  await page.context().route('https://wa.me/**', (r) => r.fulfill({ body: '' }));
  page.on('request', (req) => {
    const { pathname, search } = new URL(req.url());
    if (pathname === '/api/clique') avisos.push(`${req.method()} ${search}`);
  });
  await page.goto(rota);
  return avisos;
};

test('a home fecha com o convite para conversar e o caminho para os outros contatos', async ({
  page,
}) => {
  await page.goto('/');
  const convite = page.locator('.cta');
  await expect(convite.getByRole('heading', { level: 2 })).toHaveText(
    `${cta.titulo} ${cta.enfase}`,
  );
  await expect(convite.getByText(cta.apoio!)).toBeVisible();
  await expect(convite.getByRole('link', { name: rotuloDaConversa })).toHaveAttribute(
    'href',
    conversaNoWhatsApp(cta.mensagem),
  );
  await expect(convite.getByRole('link', { name: cta.segundoCaminho.rotulo })).toHaveAttribute(
    'href',
    '/contato',
  );
});

for (const { rota, slug, dados } of projetos)
  test(`${slug}: o convite cita o Projeto na mensagem e oferece os outros contatos`, async ({
    page,
  }) => {
    await page.goto(rota);
    const convite = page.locator('.cta');
    await expect(convite).toBeVisible();
    const href = await convite.getByRole('link', { name: rotuloDaConversa }).getAttribute('href');
    expect(new URL(href ?? '').searchParams.get('text')).toContain(dados.titulo);
    const { rotulo } = ctaDoProjeto(dados.titulo).segundoCaminho;
    await expect(convite.getByRole('link', { name: rotulo })).toHaveAttribute('href', '/contato');
  });

for (const [rota, bloco, lugar] of [
  ['/', '.rail', 'topo'],
  ['/', '.hero-caminhos', 'inicio'],
  ['/', '.cta', 'convite'],
  [primeiro.rota, '.cta', 'convite'],
  [primeiro.rota, 'footer', 'rodape'],
  ['/contato', '.c-list', 'canais'],
] as const)
  test(`o clique no WhatsApp de ${bloco} em ${rota} abre a conversa e conta uma vez`, async ({
    page,
  }) => {
    const avisos = await abrir(page, rota);
    const resposta = page.waitForResponse(/\/api\/clique/);
    const conversa = page.waitForEvent('popup');
    await page
      .locator(bloco)
      .getByRole('link', { name: /WhatsApp/ })
      .click();
    expect((await conversa).url()).toContain('https://wa.me/5534999461403?text=');
    expect((await resposta).status()).toBe(204);
    expect(avisos).toEqual([`POST ?${new URLSearchParams({ pagina: rota, lugar }).toString()}`]);
  });

test('o botão do meio, que abre a conversa em outra aba, também conta', async ({ page }) => {
  const avisos = await abrir(page, '/');
  const resposta = page.waitForResponse(/\/api\/clique/);
  await page
    .locator('.cta')
    .getByRole('link', { name: rotuloDaConversa })
    .click({ button: 'middle' });
  expect((await resposta).status()).toBe(204);
  expect(avisos).toHaveLength(1);
});

test('a conversa abre mesmo com a contagem fora do ar', async ({ page }) => {
  await abrir(page, '/');
  await page.route('**/api/clique**', (r) => r.abort());
  const conversa = page.waitForEvent('popup');
  await page.locator('.cta').getByRole('link', { name: rotuloDaConversa }).click();
  expect((await conversa).url()).toBe(conversaNoWhatsApp(cta.mensagem));
});

test('compartilhar um Projeto pelo WhatsApp não conta como conversa', async ({ page }) => {
  const avisos = await abrir(page, primeiro.rota);
  const conversa = page.waitForEvent('popup');
  await page
    .locator('.share')
    .getByRole('link', { name: /WhatsApp/ })
    .click();
  await conversa;
  expect(avisos).toEqual([]);
});

test('um pedido de outro site, ou sem a forma de um clique, não conta', async ({ request }) => {
  const clique = '/api/clique?pagina=/&lugar=convite';
  const deFora = await request.post(clique, { headers: { Origin: 'https://exemplo.com' } });
  expect(deFora.status()).toBe(403);
  const semForma = await request.post('/api/clique?pagina=/&lugar=outro');
  expect(semForma.status()).toBe(400);
});
