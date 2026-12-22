/** The part of Netlify's storage library used here. The library itself is only installed when the server is published. */
declare module '@netlify/blobs' {
  export function getStore(options: { name: string; consistency?: 'strong' | 'eventual' }): {
    list(options: { prefix?: string }): Promise<{ blobs: { key: string }[] }>;
    set(key: string, value: string): Promise<unknown>;
    delete(key: string): Promise<void>;
  };
}
