# Domain Docs

Como as skills de engenharia usam a documentação de domínio deste repo, que é **single-context**:

- **`GLOSSARY.md`**, na raiz: os termos do domínio e os campos do conteúdo.
- **`docs/adr/NNNN-titulo-da-decisao.md`**: as decisões. Leia os que tocam a área em que vai trabalhar.

A skill `domain-modeling` mantém os dois.

## Use o vocabulário do glossário

Quando a saída nomear um conceito de domínio (título de issue, proposta de refactor, hipótese, nome de teste), use o termo como o `GLOSSARY.md` o define; a linha _Avoid_ de cada termo traz os sinônimos a deixar de lado.

Se o conceito ainda não está lá, ou você está criando um termo que o projeto não usa (reconsidere), ou há uma lacuna real (anote para `domain-modeling`).

## Sinalize conflitos com ADRs

Se a saída contradisser um ADR, diga isso abertamente:

> _Contradiz o ADR 0008 (PhotoSwipe como lightbox), mas vale reabrir porque…_
