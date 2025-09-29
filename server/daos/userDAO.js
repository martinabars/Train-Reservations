// userDAO.js
// Data Access Object for user management and authentication

"use strict";

const crypto = require("crypto");
const db = require("../db");

// Get user by username
exports.getUser = (username, password) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM users WHERE username = ?";
    db.get(sql, [username], (err, row) => {
      if (err) reject(err);
      else if (row === undefined) resolve(false);
      else {
        const user = {
          id: row.id,
          username: row.username,
          name: row.name,
          totp_secret: row.totp_secret,
        };
        // Check the hashes with an async call
        crypto.scrypt(password, row.salt, 32, function (err, hashedPassword) {
          // Generate 32 bytes hash
          if (err) reject(err);
          if (
            !crypto.timingSafeEqual(
              Buffer.from(row.hash, "hex"),
              hashedPassword
            )
          )
            // Compare hex hash from DB with generated hash
            resolve(false);
          else resolve(user);
        });
      }
    });
  });
};

// Get user by id (for session)
exports.getUserById = (id) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM users WHERE id = ?";
    db.get(sql, [id], (err, row) => {
      if (err) reject(err);
      else if (row === undefined) resolve(false);
      else
        resolve({
          id: row.id,
          username: row.username,
          name: row.name,
          totp_secret: row.totp_secret,
        });
    });
  });
};
