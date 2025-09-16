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





// const mysql = require("mysql2/promise");
// require("dotenv").config();

// const db = mysql.createPool({
//   host: process.env.DB_HOST_PROD || process.env.DB_HOST,
//   user: process.env.DB_USER_PROD || process.env.DB_USER,
//   password: process.env.DB_PASSWORD_PROD || process.env.DB_PASSWORD,
//   database: process.env.DB_NAME_PROD || process.env.DB_NAME,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

// module.exports = db;






const mysql = require("mysql2/promise");
require("dotenv").config();

const dbConfig = {
  host: process.env.DB_HOST_PROD || process.env.DB_HOST,
  user: process.env.DB_USER_PROD || process.env.DB_USER,
  password: process.env.DB_PASSWORD_PROD || process.env.DB_PASSWORD,
  database: process.env.DB_NAME_PROD || process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

// ✅ Add SSL only if DB_USE_SSL=true
if (process.env.DB_USE_SSL === "true") {
  dbConfig.ssl = { rejectUnauthorized: false };
}

const db = mysql.createPool(dbConfig);

module.exports = db;
