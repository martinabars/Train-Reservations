// HomePage.jsx

import { Container, Row, Col, Card, Alert } from "react-bootstrap";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SeatGrid from "./SeatGrid";
import ClassSelector from "./ClassSelector";
import trainIcon from "../assets/train-icon.png";

const HomePage = ({ seats, stats }) => {
  const [selectedClass, setSelectedClass] = useState("first");
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  const navigate = useNavigate();

  // Handle seat click
  const handleSeatClick = (seatId) => {
    // Find the clicked seat
    const clickedSeat = seats.find((seat) => seat.id === seatId);
    if (clickedSeat && clickedSeat.status === "available") {
      // Show the alert instead of redirecting
      setShowLoginAlert(true);
    }
  };

  // Calculate statistics for the selected class
  const getStatsForClass = (className) => {
    // Filter seats by selected class
    const classSeats = seats.filter((seat) => seat.class === className);

    // Calculate statistics from real data
    const stats = classSeats.reduce(
      (acc, seat) => {
        acc[seat.status] = (acc[seat.status] || 0) + 1;
        return acc;
      },
      { available: 0, occupied: 0, user: 0, requested: 0 }
    );

    // Configuration for seat layout by class to calculate total
    const classConfig = {
      first: { rows: 10, seatsPerRow: 2 },
      second: { rows: 15, seatsPerRow: 3 },
      economy: { rows: 18, seatsPerRow: 4 },
    };

    const config = classConfig[className];
    const total = config.rows * config.seatsPerRow;

    return {
      available: stats.available || 0,
      occupied: stats.occupied || 0,
      user: stats.user || 0,
      requested: stats.requested || 0,
      total,
    };
  };

  const currentStats = getStatsForClass(selectedClass);

  return (
    <div className="page-container">
      <Container className="mt-4" fluid="md" style={{ maxWidth: "1100px" }}>
        {showLoginAlert && (
          <Row className="justify-content-center mb-3">
            <Col xs={12}>
              <Alert
                className="alert-violet"
                dismissible
                onClose={() => setShowLoginAlert(false)}
                style={{ textAlign: "center" }}
              >
                <i className="bi bi-info-circle"></i> Please{" "}
                <strong>login</strong> to make a reservation. Click the Login
                button above.
              </Alert>
            </Col>
          </Row>
        )}
        <Row className="justify-content-center">
          <Col xs={12}>
            <Card className="card-violet">
              <Card.Header className="card-header-violet text-center">
                <h2 className="mb-3">
                  <img
                    src={trainIcon}
                    alt="Train"
                    className="train-icon-violet me-2"
                    style={{ width: "28px", height: "28px" }}
                  />
                  Welcome to Travel by Train!
                </h2>
                <p className="text-muted">
                  Select a class to view available seats:
                </p>
                <div style={{ marginTop: "1rem" }}>
                  <ClassSelector
                    selectedClass={selectedClass}
                    onSelect={setSelectedClass}
                  />
                </div>
              </Card.Header>
              <Card.Body>
                <SeatGrid
                  seats={seats}
                  size="large"
                  stats={currentStats}
                  selectedClass={selectedClass}
                  simple={true}
                  onSeatClick={handleSeatClick}
                />
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default HomePage;
