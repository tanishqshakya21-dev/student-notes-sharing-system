const mysql = require('mysql2/promise');
const { DB } = require('./env');

const pool = mysql.createPool({
  ...DB,
  ssl: process.env.DB_SSL === 'true'
    ? { minVersion: 'TLSv1.2' }
    : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
});

module.exports = pool;
