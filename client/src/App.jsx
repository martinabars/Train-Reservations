// App.jsx
// Main application component handling routing, user session, and state management

import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./App.css";
import API from "./API";

import {
  MainLayout,
  LoginLayout,
  TotpLayout,
  HomeLayout,
  ReservationLayout,
  NotFoundLayout,
} from "./components/Layout";

// Main App component: handles routing, authentication, and seat data
function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null); // Authenticated user
  const [loading, setLoading] = useState(true); // Loading state
  const [seats, setSeats] = useState([]); // All seats (public or user)
  const [stats, setStats] = useState({
    available: 0,
    occupied: 0,
    user: 0,
    requested: 0,
    conflict: 0,
  });

  //----------------------------------------------------------------------------
  // Check session on mount

  // On mount: check user session and load seats
  useEffect(() => {
    API.getUserInfo()
      .then((u) => {
        setUser(u);
        if (u) {
          loadAuthenticatedSeats();
        } else {
          loadPublicSeats();
        }
      })
      .catch(() => {
        setUser(null);
        loadPublicSeats();
      })
      .finally(() => setLoading(false));
  }, []);

  // Refresh user info when navigating to reservations (for TOTP status)
  const refreshUserInfo = async () => {
    if (user) {
      try {
        const updatedUser = await API.getUserInfo();
        setUser(updatedUser);
      } catch (error) {
        console.error("Error refreshing user info:", error);
      }
    }
  };

  // Load seats for home page (public, no authentication required)
  const loadPublicSeats = async () => {
    try {
      const [firstClass, secondClass, economy] = await Promise.all([
        API.getSeats("first"),
        API.getSeats("second"),
        API.getSeats("economy"),
      ]);
      const allSeats = [
        ...generatePublicSeatList(firstClass, "first"),
        ...generatePublicSeatList(secondClass, "second"),
        ...generatePublicSeatList(economy, "economy"),
      ];
      setSeats(allSeats);
      calculateStats(allSeats);
    } catch (err) {
      console.error("Error loading public seats:", err);
      setSeats([]);
      setStats({
        available: 0,
        occupied: 0,
        user: 0,
        requested: 0,
        conflict: 0,
      });
    }
  };

  // Load seats for reservation page (with user data)
  const loadAuthenticatedSeats = async () => {
    try {
      const [
        firstClass,
        secondClass,
        economy,
        userFirstSeats,
        userSecondSeats,
        userEconomySeats,
      ] = await Promise.all([
        API.getSeats("first"),
        API.getSeats("second"),
        API.getSeats("economy"),
        API.getUserSeats("first"),
        API.getUserSeats("second"),
        API.getUserSeats("economy"),
      ]);
      const allSeats = [
        ...generateAuthenticatedSeatList(firstClass, "first", userFirstSeats),
        ...generateAuthenticatedSeatList(
          secondClass,
          "second",
          userSecondSeats
        ),
        ...generateAuthenticatedSeatList(economy, "economy", userEconomySeats),
      ];
      setSeats(allSeats);
      calculateStats(allSeats);
    } catch (err) {
      console.error("Error loading authenticated seats:", err);
      setSeats([]);
      setStats({
        available: 0,
        occupied: 0,
        user: 0,
        requested: 0,
        conflict: 0,
      });
    }
  };

  // Generate seat list for home page (public view)
  const generatePublicSeatList = (classData, className) => {
    const seats = [];
    for (let row = 1; row <= classData.rows; row++) {
      for (let seat = 1; seat <= classData.seatsPerRow; seat++) {
        const seatId = `${row}${String.fromCharCode(64 + seat)}`;
        const seatLetter = String.fromCharCode(64 + seat);
        const isOccupied = classData.occupiedSeats?.some(
          (occupiedSeat) =>
            occupiedSeat.row === row && occupiedSeat.seat === seatLetter
        );
        seats.push({
          id: seatId,
          row,
          seat,
          class: className,
          status: isOccupied ? "occupied" : "available",
        });
      }
    }
    return seats;
  };

  // Generate seat list for reservation page (with user states)
  const generateAuthenticatedSeatList = (
    classData,
    className,
    userSeats = []
  ) => {
    const seats = [];
    for (let row = 1; row <= classData.rows; row++) {
      for (let seat = 1; seat <= classData.seatsPerRow; seat++) {
        const seatId = `${row}${String.fromCharCode(64 + seat)}`;
        const seatLetter = String.fromCharCode(64 + seat);
        const isOccupied = classData.occupiedSeats?.some(
          (occupiedSeat) =>
            occupiedSeat.row === row && occupiedSeat.seat === seatLetter
        );
        const isUserSeat = userSeats.some(
          (userSeat) => userSeat.row === row && userSeat.seat === seatLetter
        );
        let status = "available";
        if (isUserSeat) {
          status = "user";
        } else if (isOccupied) {
          status = "occupied";
        }
        seats.push({
          id: seatId,
          row,
          seat,
          class: className,
          status: status,
        });
      }
    }
    return seats;
  };

  // Calculate seat statistics for UI
  const calculateStats = (seatsData) => {
    const stats = seatsData.reduce(
      (acc, seat) => {
        acc[seat.status] = (acc[seat.status] || 0) + 1;
        return acc;
      },
      { available: 0, occupied: 0, user: 0, requested: 0, conflict: 0 }
    );
    setStats(stats);
  };

  // Handle user login
  async function handleLogin(credentials) {
    try {
      const res = await API.login(credentials.username, credentials.password);
      setUser(res);
      await loadAuthenticatedSeats();
    } catch (err) {
      setUser(null);
      throw new Error(
        err.message || "Login failed. Please check your credentials."
      );
    }
  }

  // Handle user logout
  const handleLogout = async () => {
    try {
      await API.logout();
      setUser(null);
      navigate("/");
    } catch (err) {
      console.error("Errore logout:", err);
    }
  };

  // Show loading indicator while fetching data
  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={<MainLayout user={user} onLogout={handleLogout} />}
      >
        <Route
          index
          element={
            user ? (
              <Navigate to="/reservations" replace />
            ) : (
              <HomeLayout seats={seats} stats={stats} />
            )
          }
        />
        <Route
          path="login"
          element={<LoginLayout login={handleLogin} user={user} />}
        />
        <Route
          path="totp"
          element={
            <TotpLayout totpSuccessful={() => navigate("/reservations")} />
          }
        />
        <Route
          path="reservations"
          element={
            user ? (
              <ReservationLayout
                user={user}
                seats={seats}
                onSeatUpdate={loadAuthenticatedSeats}
                onLogout={handleLogout}
                onMount={refreshUserInfo}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<NotFoundLayout />} />
      </Route>
    </Routes>
  );
}

export default App;
