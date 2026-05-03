const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const connection = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
});

const sql = fs.readFileSync(path.join(__dirname, 'database.sql'), 'utf8');

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL server:', err);
        process.exit(1);
    }
    console.log('Connected to MySQL server.');

    connection.query(sql, (err, results) => {
        if (err) {
            console.error('Error executing SQL script:', err);
            process.exit(1);
        }
        console.log('Database and tables initialized successfully.');
        connection.end();
    });
});
