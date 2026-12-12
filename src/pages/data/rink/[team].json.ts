import type { APIRoute } from 'astro';
import data from '../../../data/rink.json';

// Astro writes one static file per team so the first visit needs only league totals.
export function getStaticPaths() {
  return Object.entries(data.teams).map(([team, shots]) => ({ params: { team }, props: { shots } }));
}

export const GET: APIRoute = ({ props }) => Response.json(props.shots);
