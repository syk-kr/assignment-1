import mysql from "mysql2/promise";

// Server-only connection pool. Never import this file from a Client Component.
export const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "kangsam_project",
  dateStrings: true,
});
