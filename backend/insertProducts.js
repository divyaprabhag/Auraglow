const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

// 1. Connect to MySQL
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'auraglow',
});

// 2. Read the JSON file
const productsData = JSON.parse(
   fs.readFileSync('./data/products.json', 'utf8')
);

// 3. Insert all products
productsData.forEach((product) => {
  const {
    id,
    name,
    type,
    description,
    purpose,
    image,
    link,
    rating,
    price,
    source,
  } = product;

  const query = `INSERT INTO products 
    (id, name, type, description, purpose, image, link, rating, price, source) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(
    query,
    [id, name, type, description, purpose, image, link, rating, price, source],
    (err, result) => {
      if (err) {
        console.error('Insert Error:', err.sqlMessage);
      } else {
        console.log(`Inserted: ${name}`);
      }
    }
  );
});