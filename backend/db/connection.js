// const mysql = require("mysql2/promise");
// require("dotenv").config();

// const db = mysql.createPool({
//   host: process.env.DB_HOST,         
//   user: process.env.DB_USER,         
//   password: process.env.DB_PASSWORD, 
//   database: process.env.DB_NAME,     
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

// module.exports = db;





const mysql = require("mysql2/promise");
require("dotenv").config();

const db = mysql.createPool({
  host: process.env.DB_HOST_PROD || process.env.DB_HOST,
  user: process.env.DB_USER_PROD || process.env.DB_USER,
  password: process.env.DB_PASSWORD_PROD || process.env.DB_PASSWORD,
  database: process.env.DB_NAME_PROD || process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = db;
