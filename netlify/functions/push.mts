/** The alert relay on Netlify, which some networks that cut off Vercel can still reach. */
import { POST } from '../../api/push';

export default (request: Request): Promise<Response> => POST(request);

export const config = { path: '/api/push', method: 'POST' };
