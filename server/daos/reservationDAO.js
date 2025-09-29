// reservationDAO.js
// Data Access Object for reservations table management

"use strict";

const db = require("../db");
const reservationSeatDAO = require("./reservationSeatDAO");

// Get all reservations for a logged-in user
exports.getReservationsByUser = (userId) => {
  return new Promise((resolve, reject) => {
    const sql = `SELECT r.id, r.class,
      GROUP_CONCAT(rs.row || rs.seat) AS seats
      FROM reservations r
      LEFT JOIN reservation_seats rs ON r.id = rs.reservation_id
      WHERE r.user_id = ?
      GROUP BY r.id`;
      // Use LEFT JOIN to include reservations without seats
    db.all(sql, [userId], (err, rows) => {
      if (err) reject(err);
      else {
        // Parse seats as array
        const result = rows.map((r) => ({
          id: r.id,
          class: r.class,
          seats: r.seats ? r.seats.split(",") : [],
        }));
        resolve(result);
      }
    });
  });
};

// Get a specific reservation by reservation ID and user ID
exports.getReservationByIdAndUser = (reservationId, userId) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM reservations WHERE id = ? AND user_id = ?";
    db.get(sql, [reservationId, userId], (err, row) => {
      if (err) reject(err);
      else resolve(row || null);
    });
  });
};

// Create a new reservation
exports.createReservation = (userId, travelClass, seats) => {
  return new Promise((resolve, reject) => {
    // First check if seats are available
    reservationSeatDAO
      .checkSeatsAvailability(seats, travelClass)
      .then((result) => {
        if (!result.available) {
          const error = new Error("Some seats are no longer available");
          error.conflictedSeats = result.conflictedSeats;
          reject(error);
          return;
        }

        // Create the reservation
        const sql = "INSERT INTO reservations (user_id, class) VALUES (?, ?)";
        db.run(sql, [userId, travelClass], function (err) {
          if (err) {
            reject(err);
            return;
          }

          const reservationId = this.lastID;

          // Add seats to the reservation
          reservationSeatDAO
            .addSeatsToReservation(reservationId, seats)
            .then((insertedSeats) => {
              resolve({
                id: reservationId,
                user_id: userId,
                class: travelClass,
                seats: insertedSeats,
              });
            })
            .catch(reject);
        });
      })
      .catch(reject);
  });
};

// Delete a reservation
exports.deleteReservation = (reservationId, userId) => {
  return new Promise((resolve, reject) => {
    // First verify the reservation belongs to the user
    this.getReservationByIdAndUser(reservationId, userId)
      .then((reservation) => {
        if (!reservation) {
          resolve(false); // Reservation not found or not owned by user
          return;
        }

        // Delete associated seats first (due to foreign key constraints)
        return reservationSeatDAO.deleteSeatsForReservation(reservationId);
      })
      .then((seatsDeleted) => {
        if (seatsDeleted === false) {
          resolve(false);
          return;
        }

        // Delete the reservation
        const sql = "DELETE FROM reservations WHERE id = ? AND user_id = ?";
        db.run(sql, [reservationId, userId], function (err) {
          if (err) reject(err);
          else resolve(this.changes > 0);
        });
      })
      .catch(reject);
  });
};

// Get all reservations for a specific class
exports.getReservationsByClass = (travelClass) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM reservations WHERE class = ?";
    db.all(sql, [travelClass], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Count reservations for a user
exports.countReservationsByUser = (userId) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT COUNT(*) as count FROM reservations WHERE user_id = ?";
    db.get(sql, [userId], (err, row) => {
      if (err) reject(err);
      else resolve(row.count);
    });
  });
};
