/** The alert relay on Netlify, which some networks that cut off Vercel can still reach. */
import { passOn } from '../../api/push';

export default (request: Request): Promise<Response> => passOn(request);

export const config = {
  path: '/api/push',
  method: 'POST',
  // Generous, because a whole phone network can share one address
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
