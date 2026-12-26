import type { APIRoute } from 'astro';
import { auth } from '../../../lib/auth-server';

export const ALL: APIRoute = ({ request }) => auth.handler(request);
