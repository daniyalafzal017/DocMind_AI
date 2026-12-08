import { env } from '../../config/env';

type RealtimeModule = typeof import('@neon/realtime/server');
let realtimePromise: Promise<{
  realtime: ReturnType<RealtimeModule['createRealtime']>;
  rawSql: RealtimeModule['rawSql'];
} | null> | null = null;

async function getRealtime() {
  if (!env.NEON_REALTIME_SECRET) return null;
  if (!realtimePromise) {
    realtimePromise = import('@neon/realtime/server').then((mod) => ({
      realtime: mod.createRealtime({
        secret: env.NEON_REALTIME_SECRET,
        db: 'neondb',
      }),
      rawSql: mod.rawSql,
    }));
  }
  return realtimePromise;
}

/**
 * Seals a workspace-scoped live SQL query on the Document table
 * for Neon Realtime WebSocket subscriptions.
 */
export const documentsRealtime = {
  isEnabled(): boolean {
    return Boolean(env.NEON_REALTIME_SECRET && env.NEON_REALTIME_URL);
  },

  async sealWorkspaceDocuments(workspaceId: string) {
    const rt = await getRealtime();
    if (!rt) {
      return null;
    }

    const query = rt.rawSql<{
      id: string;
      originalName: string;
      status: string;
      processingProgress: number;
      updatedAt: string;
    }>(
      `SELECT "id", "originalName", "status", "processingProgress", "updatedAt"
       FROM "Document"
       WHERE "workspaceId" = $1 AND "status" <> 'DELETED'
       ORDER BY "createdAt" DESC
       LIMIT 50`,
      [workspaceId]
    );

    const sealed = await rt.realtime.seal({ query });
    return {
      realtimeUrl: env.NEON_REALTIME_URL,
      sealedQuery: sealed,
    };
  },
};
