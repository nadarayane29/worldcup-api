const Database = require('better-sqlite3');
const db = new Database('worldcup.db', { verbose: console.log });
module.exports = db;