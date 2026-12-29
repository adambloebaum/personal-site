import type { APIRoute, GetStaticPaths } from 'astro';
import { getWorks, type Work } from '../../lib/site';

export const getStaticPaths = (async () => (await getWorks())
  .filter(w => w.data.type === 'publication')
  .map(work => ({ params: { id: work.id }, props: { work } }))) satisfies GetStaticPaths;

function escapeBib(value: string) {
  return value.replace(/([&%#$_{}])/g, c => '\\' + c);
}

export const GET: APIRoute<{ work: Work }> = ({ props: { work } }) => {
  const d = work.data;
  if (d.type !== 'publication') throw new Error('Only publications have citation files');
  const year = d.date.getUTCFullYear();
  const key = `bloebaum${year}-${work.id}`;
  const preprint = d.status === 'Preprint';
  const fields = [
    `title = {{${escapeBib(d.title)}}}`,
    `author = {${d.authors.map(escapeBib).join(' and ')}}`,
    `year = {${year}}`,
    `${preprint ? 'howpublished' : 'journal'} = {${escapeBib(d.venue)}}`,
    `note = {${d.status}}`,
    ...(d.doi ? [`doi = {${d.doi}}`] : []),
    ...(d.url ? [`url = {${d.url}}`] : []),
  ];
  return new Response(`@${preprint ? 'misc' : 'article'}{${key},\n  ${fields.join(',\n  ')}\n}\n`, {
    headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' },
  });
};
