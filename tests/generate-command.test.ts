import { describe, expect, it } from 'vitest';
import * as z from 'zod';

import { Client, generateCommand } from '@/index';

const respondWith = (body: object) => async () =>
  new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });

describe('generateCommand', () => {
  it('should not change the given schema', async () => {
    const response = z.object({ ok: z.boolean() });
    const schema = { response };
    const command = generateCommand({
      method: 'GET',
      path: '/test',
      client: new Client({ fetcher: respondWith({ ok: true }) as any }),
      schema
    });

    for (let i = 0; i < 3; i++) {
      const { data, error } = await command();
      expect(error).toBeUndefined();
      expect(data).toEqual({ ok: true });
    }
    expect(schema.response).toBe(response);
  });

  it('should still accept an error response', async () => {
    const command = generateCommand({
      method: 'GET',
      path: '/test',
      client: new Client({ fetcher: respondWith({ errors: ['permission denied'] }) as any }),
      schema: { response: z.object({ ok: z.boolean() }) }
    });

    for (let i = 0; i < 2; i++) {
      const { error } = await command();
      expect(error?.message).toContain('permission denied');
    }
  });
});
