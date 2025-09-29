// reservationSeatDAO.js
// Data Access Object for reservation_seats table management

"use strict";

const db = require("../db");

// Define car configurations
const CAR_CONFIGURATIONS = {
  first: { rows: 10, seatsPerRow: 2 },
  second: { rows: 15, seatsPerRow: 3 },
  economy: { rows: 18, seatsPerRow: 4 },
};

// Get car configuration for a specific class
// Used internally
exports.getCarConfiguration = (travelClass) => {
  return CAR_CONFIGURATIONS[travelClass] || null;
};

// Get user's seats for a specific class
// Called in /api/seats/:class/user endpoint
exports.getUserSeatsByClass = (userId, travelClass) => {
  return new Promise((resolve, reject) => {
    const sql = `SELECT rs.row, rs.seat, r.id as reservation_id
                 FROM reservation_seats rs 
                 JOIN reservations r ON rs.reservation_id = r.id 
                 WHERE r.user_id = ? AND r.class = ?`;

    db.all(sql, [userId, travelClass], (err, rows) => {
      if (err) reject(err);
      else {
        const userSeats = rows.map((row) => ({
          row: row.row,
          seat: row.seat,
          reservationId: row.reservation_id,
        }));
        resolve(userSeats);
      }
    });
  });
};

// Check if seats are available (not occupied)
// Called by createReservation in reservationDAO.js
exports.checkSeatsAvailability = (seats, travelClass) => {
  return new Promise((resolve, reject) => {
    if (!seats || seats.length === 0) {
      resolve({ available: true, conflictedSeats: [] });
      return;
    }

    // Create placeholders for the seats
    const placeholders = seats.map(() => "(?, ?)").join(", ");
    const seatParams = [];
    seats.forEach((seat) => {
      seatParams.push(seat.row, seat.seat);
    });

    const sql = `SELECT rs.row, rs.seat
                 FROM reservation_seats rs 
                 JOIN reservations r ON rs.reservation_id = r.id 
                 WHERE r.class = ? AND (rs.row, rs.seat) IN (${placeholders})`;

    db.all(sql, [travelClass, ...seatParams], (err, occupiedSeats) => {
      if (err) reject(err);
      else {
        const conflictedSeats = occupiedSeats.map(
          (seat) => `${seat.row}${seat.seat}`
        );
        resolve({
          available: occupiedSeats.length === 0,
          conflictedSeats: conflictedSeats,
        });
      }
    });
  });
};

// Add seats to a reservation
// Called by createReservation in reservationDAO.js
exports.addSeatsToReservation = (reservationId, seats) => {
  return new Promise((resolve, reject) => {
    const insertedSeats = [];
    let insertedCount = 0;

    // Insert each seat individually
    for (const seat of seats) {
      const sql =
        "INSERT INTO reservation_seats (reservation_id, row, seat) VALUES (?, ?, ?)";
      db.run(sql, [reservationId, seat.row, seat.seat], function (err) {
        if (err) {
          reject(err);
          return;
        }

        insertedSeats.push({
          id: this.lastID,
          reservation_id: reservationId,
          row: seat.row,
          seat: seat.seat,
        });

        insertedCount++;
        if (insertedCount === seats.length) {
          resolve(insertedSeats);
        }
      });
    }
  });
};

// Delete all seats for a reservation (when reservation is deleted)
// Called by deleteReservation in reservationDAO.js
exports.deleteSeatsForReservation = (reservationId) => {
  return new Promise((resolve, reject) => {
    const sql = "DELETE FROM reservation_seats WHERE reservation_id = ?";
    db.run(sql, [reservationId], function (err) {
      if (err) reject(err);
      else resolve(this.changes);
    });
  });
};

// Get complete seat information for a specific class (counts + occupied seats)
// Called in /api/seats/:class endpoint
exports.getSeatsInfoForClass = (travelClass) => {
  return new Promise((resolve, reject) => {
    const config = this.getCarConfiguration(travelClass);
    if (!config) {
      reject(new Error("Invalid travel class"));
      return;
    }

    const totalSeats = config.rows * config.seatsPerRow;

    // Single query to get all occupied seats with user info
    const sql = `SELECT rs.row, rs.seat, r.user_id, COUNT(*) OVER() as total_occupied
                 FROM reservation_seats rs 
                 JOIN reservations r ON rs.reservation_id = r.id 
                 WHERE r.class = ?`;

    db.all(sql, [travelClass], (err, rows) => {
      if (err) {
        reject(err);
      } else {
        const occupiedCount = rows.length;
        const occupiedSeats = rows.map((row) => ({
          row: row.row,
          seat: row.seat,
          userId: row.user_id,
        }));

        resolve({
          // Seat counts
          total: totalSeats,
          occupied: occupiedCount,
          available: totalSeats - occupiedCount,
          rows: config.rows,
          seatsPerRow: config.seatsPerRow,
          // Occupied seats details
          occupiedSeats: occupiedSeats,
        });
      }
    });
  });
};

// Validate seat format (row number + seat letter)
// Called internally
exports.validateSeat = (seat, travelClass) => {
  const config = this.getCarConfiguration(travelClass);
  if (!config) return false;

  const seatLabels = ["A", "B", "C", "D"];

  return (
    seat.row >= 1 &&
    seat.row <= config.rows &&
    seatLabels.includes(seat.seat) &&
    seatLabels.indexOf(seat.seat) < config.seatsPerRow
  );
};

// Validate multiple seats
// Called in POST /api/reservations endpoint
exports.validateSeats = (seats, travelClass) => {
  for (const seat of seats) {
    if (!this.validateSeat(seat, travelClass)) {
      return {
        valid: false,
        error: `Invalid seat: ${seat.row}${seat.seat} for class ${travelClass}`,
      };
    }
  }

  return { valid: true };
};
