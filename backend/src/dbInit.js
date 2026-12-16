// Creates the database, tables, categories and demo accounts:  npm run db:init
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const { DB } = require('./config/env');

(async () => {
  const { database, ...conn } = DB;
  const c = await mysql.createConnection({ ...conn, multipleStatements: true });
  await c.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4`);
  await c.query(`USE \`${database}\``);
  await c.query(fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8'));

  const cats = {
    'Computer Science and Engineering': {
      3: ['Data Structures', 'Discrete Structures', 'Digital Electronics'],
      4: ['Database Management Systems', 'Operating Systems', 'Analysis of Algorithms'],
      5: ['Computer Networks', 'Software Engineering', 'Web Technology'],
      6: ['Compiler Design', 'Machine Learning', 'Cyber Security'],
    },
    'Information Technology': { 3: ['Data Structures', 'Digital Electronics'], 4: ['Database Management Systems', 'Operating Systems'] },
    'Electronics and Communication': { 3: ['Signals and Systems', 'Network Analysis'], 4: ['Analog Circuits', 'Digital Signal Processing'] },
  };
  for (const [branch, sems] of Object.entries(cats))
    for (const [sem, subjects] of Object.entries(sems))
      for (const subject of subjects)
        for (let unit = 1; unit <= 5; unit++)
          await c.execute('INSERT IGNORE INTO categories (branch, semester, subject, unit) VALUES (?, ?, ?, ?)', [branch, Number(sem), subject, unit]);

  const demo = [
    ['Administrator', 'admin@college.edu', 'Admin@1234', 'Computer Science and Engineering', 5, 'admin'],
    ['Demo Student', 'student@college.edu', 'Student@1234', 'Computer Science and Engineering', 3, 'student'],
  ];
  for (const [name, email, pw, branch, sem, role] of demo)
    await c.execute('INSERT IGNORE INTO users (name, email, password_hash, branch, semester, account_role) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, await bcrypt.hash(pw, 10), branch, sem, role]);

  const [[{ n }]] = await c.query('SELECT COUNT(*) AS n FROM categories');
  console.log(`Database "${database}" ready: ${n} categories, demo accounts created.`);
  console.log('  Admin   : admin@college.edu   / Admin@1234');
  console.log('  Student : student@college.edu / Student@1234  (demo accounts - change/delete before real use)');
  await c.end();
})().catch((e) => { console.error('db:init failed:', e.message); process.exit(1); });
