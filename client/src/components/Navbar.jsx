// Navbar.jsx
// Main navigation bar for the app, handles user session and navigation

import {
  Navbar as BootstrapNavbar,
  Nav,
  Container,
  Button,
} from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import ConfirmationModal from "./ConfirmationModal";
import trainIcon from "../assets/train-icon.png";

// Navbar component: shows navigation and user info, handles login/logout
const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutConfirmModal, setShowLogoutConfirmModal] = useState(false);

  // Handle click on brand/home: if logged in, ask for logout confirmation
  const handleHome = () => {
    if (user) {
      setShowLogoutConfirmModal(true);
    } else {
      navigate("/");
    }
  };

  // Go to login page
  const handleLogin = () => {
    navigate("/login");
  };

  // Confirm logout from modal
  const handleConfirmLogout = () => {
    setShowLogoutConfirmModal(false);
    handleLogout();
  };

  // Perform logout and go to home
  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
    navigate("/");
  };

  // Go to reservations page
  const handleReservations = () => {
    navigate("/reservations");
  };

  // Render navigation bar and modal
  return (
    <BootstrapNavbar className="navbar-violet" variant="dark" expand="lg">
      <Container>
        <BootstrapNavbar.Brand
          role="button"
          onClick={handleHome}
          style={{ cursor: "pointer" }}
        >
          <img
            src={trainIcon}
            alt="Train"
            className="train-icon-violet me-2"
            style={{ width: "24px", height: "24px" }}
          />
          Travel by Train
        </BootstrapNavbar.Brand>

        <Nav className="ms-auto align-items-center">
          {user ? (
            <>
              <Nav.Item className="me-3 d-flex align-items-center">
                <span className="navbar-text d-flex align-items-center">
                  <i className="bi bi-person-circle me-2"></i> Welcome,{" "}
                  {user.username}
                </span>
              </Nav.Item>

              {location.pathname !== "/reservations" && (
                <Nav.Item className="me-2 d-flex align-items-center">
                  <Button
                    className="btn-outline-violet"
                    size="sm"
                    onClick={handleReservations}
                  >
                    <i className="bi bi-ticket me-1"></i> My Reservations
                  </Button>
                </Nav.Item>
              )}

              <Nav.Item className="d-flex align-items-center">
                <Button
                  className="btn-outline-violet"
                  size="sm"
                  onClick={handleLogout}
                >
                  <i className="bi bi-box-arrow-right me-1"></i> Logout
                </Button>
              </Nav.Item>
            </>
          ) : (
            <>
              {location.pathname !== "/" && (
                <Nav.Item className="me-2 d-flex align-items-center">
                  <Button
                    className="btn-outline-violet"
                    size="sm"
                    onClick={handleHome}
                  >
                    <i className="bi bi-house me-1"></i> Home
                  </Button>
                </Nav.Item>
              )}

              {location.pathname !== "/login" && (
                <Nav.Item className="d-flex align-items-center">
                  <Button
                    className="btn-outline-violet"
                    size="sm"
                    onClick={handleLogin}
                  >
                    <i className="bi bi-box-arrow-in-right me-1"></i> Login
                  </Button>
                </Nav.Item>
              )}
            </>
          )}
        </Nav>
      </Container>

      <ConfirmationModal
        show={showLogoutConfirmModal}
        onHide={() => setShowLogoutConfirmModal(false)}
        onConfirm={handleConfirmLogout}
        title="Logout Required"
        message="To view the public home page, you need to logout first. Do you want to logout?"
        confirmText="Logout"
        cancelText="Cancel"
        confirmVariant="violet"
      />
    </BootstrapNavbar>
  );
};

export default Navbar;
