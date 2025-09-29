// index.js
// Express server with passport.js authentication

"use strict";

/*** import modules ***/

const express = require("express");
const morgan = require("morgan");
const { check, validationResult, oneOf } = require("express-validator"); // validation middleware
const cors = require("cors");

// modules for accessing the tables in the database
const userDAO = require("./daos/userDAO");
const reservationDAO = require("./daos/reservationDAO");
const reservationSeatDAO = require("./daos/reservationSeatDAO");

// Create the Express app and define the port
const app = express();
const PORT = 3001;

// Middleware setup
app.use(morgan("dev")); // Logging requests to the console
app.use(express.json()); // Parse JSON bodies

// Enable Cross-Origin Resource Sharing (CORS) for the frontend communication
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

/*** Passport ***/

// authentication middleware and authentication strategies
const passport = require("passport");
const LocalStrategy = require("passport-local"); // local strategy for username/password

const base32 = require("thirty-two");
const TotpStrategy = require("passport-totp").Strategy; // totp strategy

// Initialize Passport.js for authentication
// The local strategy is used for username/password authentication
passport.use(
  new LocalStrategy(function (username, password, callback) {
    userDAO
      .getUser(username, password)
      .then((user) => {
        if (!user)
          return callback(null, false, {
            message: "Incorrect username or password.",
          });
        return callback(null, user);
      })
      .catch((err) => callback(err));
  })
);

// Serialize and deserialize user instances to support sessions
// The serialization is used to store user ID in the session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Extract the current (logged-in) user from the session
// extra check: double check that the user is still in the database
passport.deserializeUser((id, done) => {
  userDAO
    .getUserById(id)
    .then((user) => done(null, user))
    .catch((err) => done(err, null));
});

/*** Creating the session ***/

const session = require("express-session");

// Session management
app.use(
  session({
    secret: "supersecuresecret",
    resave: false,
    saveUninitialized: false,
  })
);
app.use(passport.authenticate("session"));

// TOTP strategy for 2FA
passport.use(
  new TotpStrategy(function (user, done) {
    if (!user.totp_secret) return done(null, null);
    return done(null, base32.decode(user.totp_secret), 30); // 30 sec = period of key validity
  })
);

// Defining authentication verification middleware
const isLoggedIn = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ error: "Not authorized" });
};

/*** Utility Functions ***/

// This function is used to format express-validator errors as strings
const errorFormatter = ({ location, msg, param, value, nestedErrors }) => {
  return `${location}[${param}]: ${msg}`;
};

// Function to extract user info to be sent to the client
function clientUserInfo(req) {
  const user = req.user;
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    canDoTotp: user.totp_secret ? true : false,
    isTotp: req.session.method === "totp",
  };
}

/*** Users APIs ***/

// POST /api/sessions
// This route is used for performing login.
app.post("/api/sessions", function (req, res, next) {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      // display wrong login messages
      return res.status(401).json({ error: info });
    }
    // success, perform the login and establish a login session
    req.login(user, (err) => {
      if (err) return next(err);

      // req.user contains the authenticated user, we send all the user info back
      // this is coming from userDAO.getUser() in LocalStrategy Verify Callback
      return res.json(clientUserInfo(req));
    });
  })(req, res, next);
});

// POST /api/login-totp
// This route is used for performing TOTP-based 2FA login.
app.post(
  "/api/login-totp",
  isLoggedIn,
  passport.authenticate("totp"), // passport expects the totp value to be in: body.code
  function (req, res) {
    req.session.method = "totp";
    res.json({ otp: "authorized" });
  }
);

// DELETE /api/sessions/current
// This route is used for logging out the current user.
app.delete("/api/sessions/current", (req, res) => {
  req.logout(() => {
    res.status(200).json({});
  });
});

// GET /api/sessions/current
// This route checks whether the user is logged in or not.
app.get("/api/sessions/current", (req, res) => {
  if (req.isAuthenticated()) {
    res.status(200).json(clientUserInfo(req));
  } else res.status(401).json({ error: "Not authenticated" });
});

/*** Reservations APIs ***/

// 1. Get all reservations for the logged-in user
// (requires authentication)
app.get("/api/reservations", isLoggedIn, (req, res) => {
  reservationDAO
    .getReservationsByUser(req.user.id)
    .then((reservations) => res.json(reservations))
    .catch((err) => res.status(500).json(err));
});

// 2. Get seat information for a specific class
// (accessible without authentication)
app.get(
  "/api/seats/:class",
  [
    check("class")
      .isIn(["first", "second", "economy"])
      .withMessage("Class must be first, second, or economy"),
  ],
  (req, res) => {
    const errors = validationResult(req).formatWith(errorFormatter);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }
    const { class: travelClass } = req.params;

    // Get seat info (counts + occupied seats)
    reservationSeatDAO
      .getSeatsInfoForClass(travelClass)
      .then((seatsInfo) => {
        res.json(seatsInfo);
      })
      .catch((err) => res.status(500).json(err));
  }
);

// 3. Get user's seats for a specific class
// (requires authentication)
app.get(
  "/api/seats/:class/user",
  isLoggedIn,
  [
    check("class")
      .isIn(["first", "second", "economy"])
      .withMessage("Class must be first, second, or economy"),
  ],
  (req, res) => {
    const errors = validationResult(req).formatWith(errorFormatter);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }
    const { class: travelClass } = req.params;

    reservationSeatDAO
      .getUserSeatsByClass(req.user.id, travelClass)
      .then((userSeats) => res.json(userSeats))
      .catch((err) => res.status(500).json(err));
  }
);

// 4. Create a new reservation
// (requires authentication, TOTP for first class)
app.post(
  "/api/reservations",
  isLoggedIn,
  [
    check("class")
      .isIn(["first", "second", "economy"])
      .withMessage("Class must be first, second, or economy"),
    check("seats")
      .isArray({ min: 1 })
      .withMessage("Seats must be a non-empty array"),
  ],
  (req, res) => {
    const errors = validationResult(req).formatWith(errorFormatter);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { class: travelClass, seats } = req.body;

    // Validate seats format
    const validation = reservationSeatDAO.validateSeats(seats, travelClass);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    // Check if user needs TOTP for first class reservations
    if (travelClass === "first" && req.session.method !== "totp") {
      console.log(
        "First class requires 2FA - Current session method:",
        req.session.method
      );
      return res.status(403).json({
        error: "TOTP authentication required for first class reservations",
      });
    }

    // Create the reservation
    reservationDAO
      .createReservation(req.user.id, travelClass, seats)
      .then((reservation) => {
        res.status(201).json(reservation);
      })
      .catch((err) => {
        console.error("Error creating reservation:", err);
        if (err.message === "Some seats are no longer available") {
          const responseData = {
            error: "Conflict seats",
            message: "Some seats are no longer available",
            conflictedSeats: err.conflictedSeats || [],
          };
          res.status(409).json(responseData);
        } else {
          res.status(500).json({ error: "Database error" });
        }
      });
  }
);

// 5. Delete a reservation
// (requires authentication)
app.delete(
  "/api/reservations/:id",
  isLoggedIn,
  [check("id").isInt({ min: 1 }).withMessage("ID must be a positive integer")],
  (req, res) => {
    const errors = validationResult(req).formatWith(errorFormatter);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const reservationId = parseInt(req.params.id);

    reservationDAO
      .deleteReservation(reservationId, req.user.id)
      .then((deleted) => {
        if (deleted) {
          res.status(200).json({});
        } else {
          res
            .status(404)
            .json({ error: "Reservation not found or not owned by user" });
        }
      })
      .catch((err) => res.status(500).json(err));
  }
);

/*** Server activation ***/

app.listen(PORT, (err) => {
  if (err) {
    console.error("Error starting server:", err);
  } else {
    console.log(`Server listening on http://localhost:${PORT}`);
  }
});
