import sql from "mssql";

export interface SqlServerConfig {
  server: string;
  port: number;
  database: string;
  user: string;
  password: string;
  encrypt: boolean;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function isDbEnabled(): boolean {
  return process.env.DB_ENABLED === "true";
}

export function getDbConfig(): SqlServerConfig {
  return {
    server: requireEnv("DB_SERVER"),
    port: Number(process.env.DB_PORT ?? "1433"),
    database: requireEnv("DB_NAME"),
    user: requireEnv("DB_USER"),
    password: requireEnv("DB_PASSWORD"),
    encrypt: (process.env.DB_ENCRYPT ?? "true") === "true",
  };
}

export class DbClient {
  static async query<T extends Record<string, unknown>>(
    queryText: string,
  ): Promise<T[]> {
    const cfg = getDbConfig();

    const pool = await sql.connect({
      server: cfg.server,
      port: cfg.port,
      database: cfg.database,
      user: cfg.user,
      password: cfg.password,
      options: {
        encrypt: cfg.encrypt,
        trustServerCertificate: !cfg.encrypt,
      },
    });

    try {
      const result = await pool.request().query<T>(queryText);
      return result.recordset;
    } finally {
      await pool.close();
    }
  }
}
