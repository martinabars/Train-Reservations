// ReservationPanel.jsx
// Component for managing and displaying reservation details, including seat selection and confirmation

import { useState } from "react";
import {
  Button,
  ButtonGroup,
  Card,
  Col,
  Form,
  InputGroup,
  Row,
  ListGroup,
} from "react-bootstrap";
import ClassSelector from "./ClassSelector";
import SeatGrid from "./SeatGrid";

import { useNavigate } from "react-router-dom";

/* TotpUpgrade */
// Show a card to invite user to enable 2FA if available
const TotpUpgrade = ({ user }) => {
  const navigate = useNavigate();

  // Don't show if user doesn't support 2FA or already has 2FA active
  if (!user?.canDoTotp || user?.isTotp) {
    return null;
  }

  const handleEnableTotp = () => {
    // Navigate to TOTP setup page
    navigate("/totp");
  };

  return (
    <Card className="mb-3 border-warning">
      <Card.Body className="py-2">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <i className="bi bi-shield-lock text-warning me-2"></i>
            <strong>Enhanced Security Available</strong>
            <br />
            <small className="text-muted">
              Login with 2FA for first class reservations
            </small>
          </div>
          <Button
            variant="outline-warning"
            size="sm"
            onClick={handleEnableTotp}
          >
            <i className="bi bi-shield-check"></i> Enable 2FA
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

/* AutoRequestInput */
// Input for requesting a random number of seats
const AutoRequestInput = ({ onRequest }) => {
  const [value, setValue] = useState(0);
  return (
    <InputGroup size="sm" className="mb-2 mt-4" style={{ maxWidth: "280px" }}>
      <Form.Control
        type="number"
        min={0}
        value={value}
        onChange={(e) => {
          const newValue = Number(e.target.value);
          setValue(newValue >= 1 ? newValue : 0);
        }}
        style={{ maxWidth: "50px" }}
      />
      <Button
        variant="outline-secondary"
        onClick={() => onRequest(value)}
        size="sm"
      >
        <i className="bi bi-shuffle"></i> Select Randomly
      </Button>
    </InputGroup>
  );
};

/* ReservationSidebar */
// Sidebar listing all reservations and allowing selection/sorting
const ReservationSidebar = ({
  onNewReservation,
  reservations,
  onSelect,
  currentReservationId,
}) => {
  const [sortBy, setSortBy] = useState("id");
  const getSortedReservations = () => {
    const sorted = [...reservations];
    if (sortBy === "id") {
      return sorted.sort((a, b) => a.id - b.id);
    } else if (sortBy === "class") {
      const classOrder = { first: 1, second: 2, economy: 3 };
      return sorted.sort((a, b) => {
        const orderA = classOrder[a.class] || 4;
        const orderB = classOrder[b.class] || 4;
        if (orderA !== orderB) {
          return orderA - orderB;
        }
        return a.id - b.id;
      });
    }
    return sorted;
  };
  return (
    <Card>
      <Card.Header>
        <Button
          className="btn-violet w-100 mb-2"
          size="sm"
          onClick={onNewReservation}
        >
          <i className="bi bi-plus-circle"></i> New reservation
        </Button>
        {reservations.length > 1 && (
          <Form.Group>
            <Form.Label className="small text-muted mb-1">Sort by:</Form.Label>
            <Form.Select
              size="sm"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="id">ID</option>
              <option value="class">Class</option>
            </Form.Select>
          </Form.Group>
        )}
        <div className="text-muted small mt-2">
          <i className="bi bi-list-ul me-1"></i>
          {reservations.length} reservation
          {reservations.length !== 1 ? "s" : ""} total
        </div>
      </Card.Header>
      <Card.Body>
        <ListGroup variant="flush">
          {getSortedReservations().map((r) => (
            <ListGroup.Item
              key={r.id}
              action
              onClick={() => onSelect(r.id)}
              className="d-flex justify-content-between align-items-center"
              style={
                r.id === currentReservationId
                  ? {
                      backgroundColor: "var(--violet-lighter)",
                      borderColor: "var(--violet-secondary)",
                      color: "var(--violet-darker)",
                    }
                  : {}
              }
            >
              <div>
                <div>
                  <strong>Reservation n.{r.id}</strong>
                </div>
                <small className="text-muted">
                  {r.class} class • {r.seats.join(", ")}
                </small>
              </div>
              <i className="bi bi-chevron-right"></i>
            </ListGroup.Item>
          ))}
        </ListGroup>
      </Card.Body>
    </Card>
  );
};

/* ReservationPanel */
// Main panel for reservation management: seat selection, class, confirm/cancel/delete
const ReservationPanel = ({
  selectedClass,
  onClassSelect,
  seats,
  onSeatClick,
  stats,
  onAutoRequest,
  onConfirm,
  onDelete,
  readonly = false,
  size = "large",
  canDelete = false,
  isNewReservation = false,
  onCancelNewReservation,
  currentReservation,
  onCloseReservation,
  requestedSeats = [],
  conflictSeats = [],
  reservations = [],
  onNewReservation,
  onSelectReservation,
  currentReservationId,
  user,
}) => (
  <>
    <TotpUpgrade user={user} />
    <Row>
      <Col md={3}>
        <ReservationSidebar
          onNewReservation={onNewReservation}
          reservations={reservations}
          onSelect={onSelectReservation}
          currentReservationId={currentReservationId}
        />
      </Col>
      <Col md={9}>
        <Card
          className={
            isNewReservation
              ? "border-primary border-2"
              : currentReservation
              ? "border-primary border-2"
              : ""
          }
        >
          <Card.Header className="card-header-violet d-flex flex-column">
            <div className="ms-auto d-flex align-items-start gap-2 justify-content-end mt-2">
              {isNewReservation && (
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={onCancelNewReservation}
                >
                  <i className="bi bi-x-lg"></i> Cancel
                </Button>
              )}
              {currentReservation && !isNewReservation && (
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={onCloseReservation}
                >
                  <i className="bi bi-x-lg"></i> Close
                </Button>
              )}
            </div>
            <Row className="align-items-start">
              <Col>
                <ClassSelector
                  selectedClass={selectedClass}
                  onSelect={onClassSelect}
                />
              </Col>
            </Row>
          </Card.Header>
          <Card.Body>
            {isNewReservation && (
              <div
                className="alert alert-info mb-3"
                style={{
                  backgroundColor: "rgba(139, 92, 246, 0.1)",
                  borderColor: "var(--violet-light)",
                  color: "var(--violet-darker)",
                }}
              >
                <i className="bi bi-info-circle me-2"></i>
                Click on the green available seats to select them, or use the
                "Select Randomly" feature below to automatically find seats for
                you.
              </div>
            )}
            <SeatGrid
              seats={seats}
              onSeatClick={onSeatClick}
              readonly={readonly}
              size={size}
              stats={stats}
              selectedClass={selectedClass}
              conflictSeats={conflictSeats}
            />
            {isNewReservation && (
              <>
                <AutoRequestInput onRequest={onAutoRequest} />
                <ButtonGroup className="w-100 mt-3">
                  <Button
                    variant="success"
                    onClick={onConfirm}
                    disabled={!requestedSeats || requestedSeats.length === 0}
                    className="me-2"
                  >
                    <i className="bi bi-check-circle"></i> Confirm
                  </Button>
                </ButtonGroup>
              </>
            )}
            {canDelete && (
              <ButtonGroup className="w-100 mt-3">
                <Button variant="danger" onClick={onDelete}>
                  <i className="bi bi-trash"></i> Delete
                </Button>
              </ButtonGroup>
            )}
          </Card.Body>
        </Card>
      </Col>
    </Row>
  </>
);

export default ReservationPanel;
