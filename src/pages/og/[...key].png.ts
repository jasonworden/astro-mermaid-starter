// Builds the share images: og/default.png for pages without their own (home, About, 404), and
// og/docs/<id>.png for each doc. Base.astro links them in its og:image tag.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { renderOgImage } from '@/lib/og-image';
import { siteConfig } from '@/site.config';

// A type rather than an interface: Astro's props must be assignable to an index signature.
type Props = {
  title: string;
  description: string;
};

export const getStaticPaths = (async () => {
  const docs = await getCollection('docs');
  const card = ({ title, description }: Props): Props => ({ title, description });
  return [
    { params: { key: 'default' }, props: card(siteConfig) },
    ...docs.map((doc) => ({ params: { key: `docs/${doc.id}` }, props: card(doc.data) })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute<Props> = async ({ props, site }) => {
  if (!site) throw new Error('Set `url` in src/site.config.ts: share images need an absolute URL.');
  const png = await renderOgImage(props.title, props.description, site);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
