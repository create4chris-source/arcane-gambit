/** Weekly Puzzle Rush and puzzle rating boards. The rules are in netlify/board.ts. */
import { getStore } from '@netlify/blobs';
import { handleBoard, type BoardStore } from '../board';

export default (request: Request): Promise<Response> => {
  const blobs = getStore({ name: 'weekly-board', consistency: 'strong' });
  const store: BoardStore = {
    list: async (prefix) => (await blobs.list(prefix ? { prefix } : {})).blobs.map((blob) => blob.key),
    add: async (name) => void (await blobs.set(name, '1')),
    remove: (name) => blobs.delete(name),
  };
  return handleBoard(request, store);
};

export const config = {
  path: '/api/board',
  method: ['GET', 'POST'],
  // Generous, because a whole phone network can share one address
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
