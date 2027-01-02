import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { tituloDaPagina } from '../../src/config.ts';
import { gruposDeServicos, paginaDeServicos, servicos } from '../../src/servicos.ts';

// Os textos dos Serviços prometem um trabalho em nome da Giordanna: estes testes guardam o que
// não pode escapar numa edição — as regras do CAU, o que ela diz fazer e os Projetos de exemplo.

test('nenhum preço aparece nos Serviços, por regra do CAU', () => {
  const textos = JSON.stringify([paginaDeServicos, gruposDeServicos]);
  assert.doesNotMatch(textos, /R\$|\breais\b|a partir de|desconto|gr[áa]tis|parcel/i);
});

test('o que exige ir ao local só é oferecido nas cidades em que ela atende em pessoa', () => {
  for (const nome of ['Reforma', 'Medição']) {
    const servico = servicos.find((s) => s.nome === nome)!;
    assert.equal(servico.exigeVisita, true);
  }
  assert.match(paginaDeServicos.atendimento, /Reforma e medição exigem visita/);
  // O resultado de busca não pode dar a entender que a reforma é feita a distância.
  assert.match(paginaDeServicos.descricao, /Reforma em Uberlândia e Araxá\./);
});

test('a página oferece o que ela mesma lista no Sobre, e nada além', () => {
  // A linha "Serviços" das Credenciais, copiada e não lida: ela a edita no CMS, e uma edição lá
  // não pode deixar o CI vermelho. Se mudar, a página muda junto, com a aprovação dela.
  const dela = 'Medição, modelagem, documentação, renderização, consultoria, reforma, interiores';
  const daPagina = servicos.map(({ nome }) => nome.toLowerCase().split(' ')[0]);
  assert.deepEqual([...daPagina].sort(), dela.toLowerCase().split(', ').sort());
});

test('todo Projeto de exemplo existe na collection', () => {
  // A página pula um Projeto que saiu do CMS, para a publicação dela não falhar; aqui se nota.
  const slugs = new Set(
    readdirSync('src/content/projetos').map((arquivo) => arquivo.replace(/\.yml$/, '')),
  );
  for (const { titulo, projetos } of gruposDeServicos)
    for (const projeto of projetos) assert.ok(slugs.has(projeto), `${titulo}: ${projeto}`);
});

test('título e descrição da página cabem no resultado de busca', () => {
  const { tituloDaBusca, descricao } = paginaDeServicos;
  assert.ok(tituloDaPagina(tituloDaBusca).startsWith(tituloDaBusca));
  assert.ok(tituloDaBusca.length <= 60, `título com ${tituloDaBusca.length}`);
  assert.ok(descricao.length >= 110 && descricao.length <= 170, `descrição: ${descricao.length}`);
});
