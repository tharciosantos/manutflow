import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const dbMocks = vi.hoisted(() => ({
  select: vi.fn(),
  limit: vi.fn(),
  from: vi.fn(),
}));

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    from: dbMocks.from,
  })),
}));

vi.mock('@/lib/logger', () => ({
  logger: vi.fn(),
}));

import { createClient } from '@supabase/supabase-js';
import { logger } from '@/lib/logger';
import { GET } from '../route';

describe('Health API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://project.supabase.co');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-role-key');

    dbMocks.limit.mockResolvedValue({ error: null });
    dbMocks.select.mockReturnValue({ limit: dbMocks.limit });
    dbMocks.from.mockReturnValue({ select: dbMocks.select });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('deve retornar status 200 com status ok quando o banco responde', async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      status: 'ok',
      message: 'API do Manutflow funcionando',
      database: 'ok',
    });
    expect(dbMocks.from).toHaveBeenCalledWith('keep_alive');
    expect(dbMocks.select).toHaveBeenCalledWith('id');
    expect(dbMocks.limit).toHaveBeenCalledWith(1);
    expect(logger).toHaveBeenCalledWith('info', 'health.db_ok');
  });

  it('deve retornar 503 sem tocar o banco quando as variáveis do Supabase faltam', async () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toEqual({
      status: 'error',
      message: 'Banco de dados não configurado',
    });
    expect(createClient).not.toHaveBeenCalled();
    expect(logger).toHaveBeenCalledWith('error', 'health.missing_env', {
      vars: ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'],
    });
  });

  it('deve retornar 503 quando a consulta ao banco falha', async () => {
    dbMocks.limit.mockResolvedValue({ error: { message: 'connection timeout' } });

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toEqual({
      status: 'error',
      message: 'Banco de dados indisponível',
    });
    expect(logger).toHaveBeenCalledWith('error', 'health.db_error', {
      error: 'connection timeout',
    });
  });
});
