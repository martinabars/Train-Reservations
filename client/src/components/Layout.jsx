// Layout.jsx

import { Outlet, useNavigate } from "react-router-dom";
import { Container, Row, Col, Button } from "react-bootstrap";
import Navbar from "./Navbar";
import LoginForm, { TotpForm } from "./LoginForm";
import HomePage from "./HomePage";
import ReservationPage from "./ReservationPage";

// --- Main Layout ---
function MainLayout({ user, onLogout }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar user={user} onLogout={onLogout} />
      <main className="flex-grow-1">
        <Container fluid className="py-4">
          <Outlet />
        </Container>
      </main>
    </div>
  );
}

// --- Login Layout ---
import { useEffect } from "react";
function LoginLayout({ login, user }) {
  const navigate = useNavigate();
  useEffect(() => {
    if (user) {
      navigate("/reservations", { replace: true });
    }
  }, [user, navigate]);
  return (
    <Row className="justify-content-center mt-5">
      <Col xs={12} md={8} lg={5}>
        <LoginForm login={login} />
      </Col>
    </Row>
  );
}

// --- TOTP Layout ---
function TotpLayout({ totpSuccessful }) {
  return (
    <Row className="justify-content-center mt-5">
      <Col xs={12} md={8} lg={5}>
        <TotpForm totpSuccessful={totpSuccessful} />
      </Col>
    </Row>
  );
}

// --- Home Layout ---
function HomeLayout({ seats, stats }) {
  return <HomePage seats={seats} stats={stats} />;
}

// --- Reservation Layout ---
function ReservationLayout(props) {
  return <ReservationPage {...props} />;
}

// --- Not Found Layout ---
function NotFoundLayout() {
  const navigate = useNavigate();
  return (
    <Row className="justify-content-center mt-5">
      <Col xs={12} md={8} className="text-center">
        <div
          className="card shadow-lg border-0"
          style={{ background: "rgba(255,255,255,0.95)", borderRadius: "15px" }}
        >
          <div className="card-body p-5">
            <h2 className="text-danger mb-4 fw-bold">404 - Page Not Found</h2>
            <p className="lead text-muted mb-4">
              Sorry, the page you are looking for doesn't exist or has been
              moved.
            </p>
            <Button
              variant="primary"
              size="lg"
              style={{ borderRadius: "25px" }}
              onClick={() => navigate("/")}
            >
              Go to Home
            </Button>
          </div>
        </div>
      </Col>
    </Row>
  );
}

export {
  MainLayout,
  LoginLayout,
  TotpLayout,
  HomeLayout,
  ReservationLayout,
  NotFoundLayout,
};
export default MainLayout;
