// API.js
// Helper functions to interact with the backend API

// Base URL for all API requests
const BASE_URL = "http://localhost:3001/api";

// Helper to handle JSON responses and errors from fetch
function getJson(httpResponsePromise) {
  // server API always return JSON, in case of error the format is the following { error: <message> }
  return new Promise((resolve, reject) => {
    httpResponsePromise
      .then((response) => {
        if (response.ok) {
          // the server always returns a JSON, even empty {}. Never null or non json, otherwise the method will fail
          response
            .json()
            .then((json) => resolve(json))
            .catch((err) => reject({ error: "Cannot parse server response" }));
        } else {
          // analyzing the cause of error
          response
            .json()
            .then((obj) => reject(obj)) // error msg in the response body
            .catch((err) => reject({ error: "Cannot parse server response" })); // something else
        }
      })
      .catch((err) => reject({ error: "Cannot communicate" })); // connection error
  });
}

// --- Authentication & session ---
// Login with username and password
function login(username, password) {
  return getJson(
    fetch(`${BASE_URL}/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    })
  );
}

// Verify TOTP code for 2FA
function verify2FA(code) {
  return getJson(
    fetch(`${BASE_URL}/login-totp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ code }),
    })
  );
}

// Logout current user
function logout() {
  return getJson(
    fetch(`${BASE_URL}/sessions/current`, {
      method: "DELETE",
      credentials: "include",
    })
  );
}

// Get info about the current user session
function getUserInfo() {
  return getJson(
    fetch(`${BASE_URL}/sessions/current`, {
      credentials: "include",
    })
  );
}

// Get seat info for a specific class
function getSeats(travelClass) {
  return getJson(fetch(`${BASE_URL}/seats/${travelClass}`));
}

// Get seats reserved by the user for a specific class
function getUserSeats(travelClass) {
  return getJson(
    fetch(`${BASE_URL}/seats/${travelClass}/user`, {
      credentials: "include",
    })
  );
}

// Get all reservations for the current user
function getReservations() {
  return getJson(
    fetch(`${BASE_URL}/reservations`, {
      credentials: "include",
    })
  );
}

// Create a new reservation
function createReservation(travelClass, seats) {
  return getJson(
    fetch(`${BASE_URL}/reservations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ class: travelClass, seats }),
    })
  );
}

// Delete a reservation by ID
function deleteReservation(reservationId) {
  return getJson(
    fetch(`${BASE_URL}/reservations/${reservationId}`, {
      method: "DELETE",
      credentials: "include",
    })
  ).then(() => true);
}

// --- High-level helpers for reservation flows ---
// Load reservations, optionally after a callback (e.g., after login)
function loadUserReservations(onMount) {
  if (onMount) return onMount().then(getReservations);
  return getReservations();
}

// Create a reservation from seat IDs, then reload reservations
function createUserReservation(selectedClass, requestedSeats) {
  const seatPositions = requestedSeats.map((seatId) => {
    const row = parseInt(seatId.slice(0, -1));
    const seat = seatId.slice(-1);
    return { row, seat };
  });
  return createReservation(selectedClass, seatPositions).then(getReservations);
}

// Delete a reservation and reload reservations
function deleteUserReservation(reservationId) {
  return deleteReservation(reservationId).then(getReservations);
}

// --- API object ---
const API = {
  login,
  verify2FA,
  logout,
  getUserInfo,
  getSeats,
  getUserSeats,
  getReservations,
  createReservation,
  deleteReservation,
  loadUserReservations,
  createUserReservation,
  deleteUserReservation,
};

export default API;
