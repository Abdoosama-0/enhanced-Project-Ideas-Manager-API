//node init-db.js run it just one time
const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./database.sqlite", (err) => {
  if (err) {
    console.error(err.message);
    throw err;
  } else {
    console.log("Connected to the SQLite database.");
    db.run(
      `CREATE TABLE ideas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT,
        userId INTEGER,
        FOREIGN KEY (userId) REFERENCES users(id)
      )
      `,
      (err) => {
        if (err) {
          console.log("Table ides already exists.");
        } else {
          console.log("Table ideas created.");
        }
      }
    );
        db.run(
      `    CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL
      );  `,
      (err) => {
        if (err) {
          console.log("Table users already exists.");
        } else {
          console.log("Table users created.");
        }
      }
    );
  }
});


module.exports = db;

