import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { rotasPublicas } from '../../src/rotas.ts';
import { ctaDoServico, site, tituloDaPagina } from '../../src/config.ts';
import { blocosDoServico, paginaDeServicos, servicos } from '../../src/servicos.ts';

// Os textos dos Serviços prometem um trabalho em nome da Giordanna: estes testes guardam o que
// não pode escapar numa edição — as regras do CAU, os links e os Projetos de exemplo.

/** Tudo o que as páginas de Serviço escrevem na tela, texto por texto. */
const textos = JSON.stringify([
  paginaDeServicos,
  blocosDoServico,
  servicos,
  servicos.map(({ mensagem }) => ctaDoServico(mensagem)),
]);

test('nenhum preço aparece nos Serviços, por regra do CAU', () => {
  assert.doesNotMatch(textos, /R\$|\breais\b|a partir de|desconto|gr[áa]tis|parcel/i);
});

test('a reforma, que exige visita, só é oferecida nas cidades em que ela atende em pessoa', () => {
  const reforma = servicos.find(({ slug }) => slug === 'reforma-de-apartamento');
  assert.deepEqual(reforma?.areas, ['Uberlândia', 'Araxá']);
  assert.doesNotMatch(reforma?.atendimento ?? '', /Brasil|distância/);
});

test('nenhum outro Serviço promete o que o site chama de reforma', () => {
  // Parede, tomada e encanamento exigem visita e responsável técnico: fora da reforma, só
  // aparecem numa pergunta que manda para ela.
  for (const servico of servicos) {
    if (servico.slug === 'reforma-de-apartamento') continue;
    const promessas = JSON.stringify({ ...servico, perguntas: [] });
    assert.doesNotMatch(promessas, /tomada|parede|el[ée]tric|hidr[áa]ulic/i, servico.slug);
  }
});

test('as descrições do buscador prendem a reforma à região em que ela atende', () => {
  for (const descricao of [site.descricao, paginaDeServicos.descricao])
    assert.match(descricao, /reforma[^.,]* (na região|em Uberlândia e Araxá)/);
});

test('todo Projeto de exemplo existe na collection', () => {
  // A página pula um Projeto que saiu do CMS, para a publicação dela não falhar; aqui se nota.
  const slugs = new Set(
    readdirSync('src/content/projetos').map((arquivo) => arquivo.replace(/\.yml$/, '')),
  );
  for (const { slug, projetos } of servicos)
    for (const projeto of projetos) assert.ok(slugs.has(projeto), `${slug}: ${projeto}`);
});

test('todo link interno das respostas leva a uma página do site', () => {
  const rotas = new Set(rotasPublicas([]));
  for (const { slug, perguntas } of servicos)
    for (const { link } of perguntas)
      if (link !== undefined && !link.href.startsWith('https://'))
        assert.ok(rotas.has(link.href.split('#')[0]!), `${slug}: ${link.href}`);
});

test('título e descrição de cada página cabem no resultado de busca', () => {
  for (const { slug, titulo, descricao } of [
    ...servicos,
    {
      slug: 'servicos',
      titulo: paginaDeServicos.tituloDaBusca,
      descricao: paginaDeServicos.descricao,
    },
  ]) {
    // O nome do site vem depois do título; o que o Google corta é a sobra, não o assunto.
    assert.ok(tituloDaPagina(titulo).startsWith(titulo));
    assert.ok(titulo.length <= 60, `${slug}: título com ${titulo.length}`);
    assert.ok(descricao.length >= 110 && descricao.length <= 170, `${slug}: ${descricao.length}`);
  }
});

test('cada mensagem do WhatsApp diz de que Serviço a pessoa veio', () => {
  const mensagens = servicos.map(({ mensagem }) => mensagem);
  assert.equal(new Set(mensagens).size, servicos.length);
  for (const mensagem of mensagens) assert.match(mensagem, /^Oi, Giordanna! Vi no seu site/);
});
