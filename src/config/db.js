
const mysql = require("mysql2/promise");
require("dotenv").config();

// Determinar si la conexión requiere SSL/TLS.
const usarSSL = process.env.DB_SSL === "true";

// Pool reutilizable para administrar las conexiones.
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: usarSSL
    ? {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true
      }
    : undefined
});

module.exports = pool;
