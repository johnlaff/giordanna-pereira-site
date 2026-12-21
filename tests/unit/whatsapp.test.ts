import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contatos, cta, ctaDoProjeto } from '../../src/config.ts';
import { receberClique, type Clique } from '../../src/contato/clique.ts';
import { conversaNoWhatsApp } from '../../src/contato/conversa.ts';

// O link do WhatsApp com a mensagem pronta e a contagem de cliques nele (ADR 0019). A contagem
// é um pedido à parte: o que ela responde, ou deixa de responder, nunca muda o link.

const pedido = (busca: string) =>
  new Request(`https://giordannapereira.arq.br/api/clique${busca}`, { method: 'POST' });

/** Manda o pedido e devolve o status com os cliques que foram contados. */
const clicar = (busca: string) => {
  const contados: Clique[] = [];
  const resposta = receberClique(pedido(busca), (clique) => contados.push(clique));
  return { resposta, contados };
};

test('a conversa abre no número dela com a mensagem escrita', () => {
  assert.equal(
    conversaNoWhatsApp('Oi, Giordanna! Vi o Quarto & Sala'),
    'https://wa.me/5534999461403?text=Oi%2C%20Giordanna!%20Vi%20o%20Quarto%20%26%20Sala',
  );
});

test('todo link de WhatsApp do site leva uma mensagem pronta', () => {
  const whatsapp = contatos.find(({ tipo }) => tipo === 'whatsapp');
  const doProjeto = ctaDoProjeto('Entre Tons');
  for (const href of [whatsapp?.href, conversaNoWhatsApp(cta.mensagem)])
    assert.match(new URL(href ?? '').searchParams.get('text') ?? '', /^Oi, Giordanna!/);
  assert.match(doProjeto.mensagem, /Entre Tons/);
});

test('o convite serve aos três visitantes do site: quem contrata, quem é parceiro e quem tem vaga', () => {
  for (const visitante of [/projeto/, /escritório/, /vaga/])
    assert.match(cta.apoio ?? '', visitante);
  // A mensagem é escrita pelo visitante, e o site não sabe qual dos três ele é.
  for (const { mensagem } of [cta, ctaDoProjeto('Entre Tons')])
    assert.match(mensagem, /quero conversar com você\.$/);
});

test('um clique conta a página, o lugar e o domínio em que o site foi aberto', () => {
  const { resposta, contados } = clicar('?pagina=/projetos/entre-tons&lugar=convite');
  assert.equal(resposta.status, 204);
  assert.deepEqual(contados, [
    { pagina: '/projetos/entre-tons', lugar: 'convite', dominio: 'giordannapereira.arq.br' },
  ]);
});

test('a home conta como a raiz', () => {
  assert.equal(clicar('?pagina=/&lugar=rodape').contados[0]?.pagina, '/');
});

test('o que não veio de um link do site não conta', () => {
  for (const busca of [
    '',
    '?pagina=/',
    '?lugar=convite',
    '?pagina=/&lugar=outro',
    '?pagina=https://exemplo.com&lugar=convite',
    '?pagina=/a%20b&lugar=convite',
    `?pagina=/${'a'.repeat(200)}&lugar=convite`,
  ]) {
    const { resposta, contados } = clicar(busca);
    assert.equal(resposta.status, 400, busca);
    assert.deepEqual(contados, [], busca);
  }
});

test('uma contagem que falha não vira erro para o visitante', () => {
  const resposta = receberClique(pedido('?pagina=/&lugar=topo'), () => {
    throw new Error('dataset fora do ar');
  });
  assert.equal(resposta.status, 204);
});

test('a resposta não fica em cache e leva os headers de segurança', () => {
  const { resposta } = clicar('?pagina=/&lugar=topo');
  assert.equal(resposta.headers.get('Cache-Control'), 'no-store');
  assert.equal(resposta.headers.get('X-Content-Type-Options'), 'nosniff');
});
