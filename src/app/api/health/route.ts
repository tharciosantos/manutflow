import { createClient } from '@supabase/supabase-js';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

/**
 * Healthcheck de produção.
 *
 * Não é estático: consulta `public.keep_alive` com a service role para provar
 * que o PostgreSQL responde. Além de relatar o estado real, cada chamada
 * conta como atividade no banco (reforça o keep-alive do Free Tier).
 *
 * 200 → banco respondeu; 503 → variáveis ausentes ou Postgres indisponível.
 */
export async function GET() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
        logger('error', 'health.missing_env', {
            vars: ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'],
        });

        return Response.json(
            {
                status: 'error',
                message: 'Banco de dados não configurado',
            },
            { status: 503 },
        );
    }

    const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });

    const { error } = await serviceClient
        .from('keep_alive')
        .select('id')
        .limit(1);

    if (error) {
        logger('error', 'health.db_error', { error: error.message });

        return Response.json(
            {
                status: 'error',
                message: 'Banco de dados indisponível',
            },
            { status: 503 },
        );
    }

    logger('info', 'health.db_ok');

    return Response.json({
        status: 'ok',
        message: 'API do Manutflow funcionando',
        database: 'ok',
    });
}
