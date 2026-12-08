declare module '@neon/realtime/server' {
  export function rawSql<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ): { sql: string; params: unknown[]; __rowType?: T };

  export function createRealtime(config: {
    secret: string;
    db: string;
  }): {
    seal(input: { query: unknown }): Promise<unknown>;
  };
}
