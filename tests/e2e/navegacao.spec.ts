import { expect, test } from '@playwright/test';

test('a transição entre páginas é a nativa do navegador, declarada em CSS', async ({ page }) => {
  await page.goto('/');
  const navegacao = await page.evaluate(() => {
    for (const folha of document.styleSheets) {
      let regras: CSSRuleList;
      try {
        regras = folha.cssRules;
      } catch {
        continue;
      }
      for (const regra of regras)
        if (regra.constructor.name === 'CSSViewTransitionRule')
          return (regra as CSSRule & { navigation: string }).navigation;
    }
    return null;
  });
  expect(navegacao, 'o navegador não encontrou a regra @view-transition').toBe('auto');
});

test('o link interno é pré-buscado antes do clique, e não antes do interesse', async ({ page }) => {
  const pedidos: string[] = [];
  const falhas: string[] = [];
  page.on('request', (req) => pedidos.push(new URL(req.url()).pathname));
  page.on('response', (res) => {
    if (res.status() >= 400) falhas.push(`${res.status()} ${new URL(res.url()).pathname}`);
  });

  await page.goto('/');
  for (const rota of ['/projetos', '/contato'])
    expect(pedidos, `${rota} foi buscada antes de alguém demonstrar interesse`).not.toContain(rota);

  // Até #11 o Contato apontava para uma página que não existia e ficava fora do prefetch; agora
  // ele é um link como os outros, e o interesse basta para a página chegar antes do clique.
  for (const rota of ['/projetos', '/contato']) {
    await page.locator(`.nav a[href="${rota}"]`).hover();
    await expect.poll(() => pedidos.includes(rota)).toBe(true);
  }
  expect(falhas).toEqual([]);
});

test('a navegação leva da home à Grade e de lá à página de um Projeto', async ({ page }) => {
  await page.goto('/');
  await page.locator('.nav a[href="/projetos"]').click();
  await expect(page).toHaveURL('/projetos');

  const primeiro = page.locator('.grade .card').first();
  const destino = await primeiro.getAttribute('href');
  await primeiro.click();
  await expect(page).toHaveURL(destino ?? '');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

// A marca levava um aria-label ("Início — Giordanna Pereira") que deixava o CAU visível fora do
// nome do link; quem navega por voz e diz o que vê não o alcançava (WCAG 2.5.3, regra
// label-content-name-mismatch do axe 4.14).
test('a marca é nomeada pelo texto que mostra, no cabeçalho e no rodapé', async ({ page }) => {
  await page.goto('/');
  for (const marca of await page.locator('a.brand').all()) {
    const visivel = (await marca.innerText()).replace(/\s+/g, ' ').trim();
    expect(visivel).not.toBe('');
    await expect(marca).toHaveAccessibleName(visivel);
  }
  await expect(page.locator('a.brand')).toHaveCount(2);
});

// O cabeçalho é fixo: um item que passa da borda some da tela sem alargar a página, e a
// varredura de larguras não o vê.
test('em 320 px o menu cabe inteiro e o botão do WhatsApp fica numa linha', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const item of await page.locator('.nav a').all()) {
    const caixa = await item.boundingBox();
    expect(caixa!.x + caixa!.width).toBeLessThanOrEqual(320);
  }
  for (const botao of await page.locator('main .btn').all())
    expect((await botao.boundingBox())!.height).toBeLessThan(64);
});
