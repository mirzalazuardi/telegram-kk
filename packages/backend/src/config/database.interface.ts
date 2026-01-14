export interface DatabaseAdapter {
  // Execute a query and return rows
  query<T = any>(sql: string, params?: any[]): Promise<T[]>;

  // Execute a query and return the first row
  queryOne<T = any>(sql: string, params?: any[]): Promise<T | null>;

  // Execute an INSERT/UPDATE/DELETE and return affected rows
  execute(sql: string, params?: any[]): Promise<{ lastInsertId?: number; affectedRows: number }>;

  // Execute multiple queries in a transaction
  transaction<T>(callback: (adapter: DatabaseAdapter) => Promise<T>): Promise<T>;

  // Run migrations
  runMigration(sql: string): Promise<void>;

  // Close connection
  close(): Promise<void>;
}

export interface DatabaseConfig {
  type: 'sqlite' | 'postgres';
  sqlite?: {
    path: string;
  };
  postgres?: {
    connectionString: string;
  };
}
