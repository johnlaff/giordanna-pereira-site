/**
 * As opções das variantes que o Sobre e a Galeria pedem ao Astro, num lugar só porque os dados
 * estruturados citam uma delas: com as mesmas opções e o mesmo formato, o `getImage` devolve o
 * arquivo que o `<img>` mostra, e o build não gera imagem a mais.
 *
 * `fit` e `position` são os que o `<Picture>` põe sozinho quando o layout é responsivo, e o
 * `getImage` não: os dois entram no nome do arquivo, e sem eles o endereço citado seria o de
 * uma imagem que a página não tem.
 */
import type { ImageMetadata, ImageOutputFormat } from 'astro';
import { getImage } from 'astro:assets';
import retrato from '../assets/retrato-cv.webp';
import { larguraMaximaDasVariantes, largurasDasVariantes, qualidadeDeImagem } from '../imagens';

const enquadramento = { fit: 'cover', position: 'center' } as const;

/** O formato do `<img>` dentro do `<picture>`: é dele o arquivo que os dados estruturados citam. */
const formatoDoImg = 'webp';

/** Os formatos do `<Picture>`: AVIF para quem lê, e o `<img>` em WebP para os demais. */
export const formatos: { formats: ImageOutputFormat[]; fallbackFormat: ImageOutputFormat } = {
  formats: ['avif'],
  fallbackFormat: formatoDoImg,
};

type Variantes = typeof variantesDoRetrato | ReturnType<typeof variantesDaGaleria>;

/** O endereço do arquivo que o `<img>` mostra com estas variantes. */
export const arquivoDoImg = async (variantes: Variantes): Promise<string> =>
  (await getImage({ ...variantes, format: formatoDoImg })).src;

/** O retrato do Sobre, em três larguras. */
export const variantesDoRetrato = {
  src: retrato,
  quality: qualidadeDeImagem,
  widths: [340, 520, 778],
  ...enquadramento,
};

/** Uma imagem da Galeria, em variantes até 2560 px (ADR 0015). */
export const variantesDaGaleria = (imagem: ImageMetadata) => ({
  src: imagem,
  width: Math.min(imagem.width, larguraMaximaDasVariantes),
  widths: largurasDasVariantes(imagem.width),
  quality: qualidadeDeImagem,
  ...enquadramento,
});
