// ReservationPage.jsx

import { Container, Row, Col, Alert } from "react-bootstrap";
import { useState, useEffect } from "react";
import ReservationPanel from "./ReservationPanel";
import ConfirmationModal from "./ConfirmationModal";
import API from "../API";

const ReservationPage = ({ user, seats, onSeatUpdate, onLogout, onMount }) => {
  const [selectedClass, setSelectedClass] = useState("first");
  const [currentReservation, setCurrentReservation] = useState(null);
  const [requestedSeats, setRequestedSeats] = useState([]);
  const [isNewReservation, setIsNewReservation] = useState(false);
  const [reservations, setReservations] = useState([]);
  const [conflictSeats, setConflictSeats] = useState([]); // highlight seats that caused conflict
  const [message, setMessage] = useState(""); // Message state for alerts
  const [showConfirmModal, setShowConfirmModal] = useState(false); // State for confirmation modal

  // Load user's reservations on component mount
  useEffect(() => {
    API.loadUserReservations(onMount)
      .then(setReservations)
      .catch((error) => console.error("Error loading reservations:", error));
  }, []);

  const handleNewReservation = () => {
    setIsNewReservation(true);
    setCurrentReservation(null);
    setRequestedSeats([]);
  };

  const handleCancelNewReservation = () => {
    setIsNewReservation(false);
    setCurrentReservation(null);
    setRequestedSeats([]);
  };

  const handleCloseReservation = () => {
    setCurrentReservation(null);
    setRequestedSeats([]);
  };

  const handleSelectReservation = (reservationId) => {
    const reservation = reservations.find((r) => r.id === reservationId);
    setCurrentReservation(reservation);
    setIsNewReservation(false);
    setSelectedClass(reservation?.class || "economy");
    setRequestedSeats([]);
  };

  const handleAutoRequest = (numSeats) => {
    if (!isNewReservation) return;

    const currentlyRequested = requestedSeats.length;

    if (numSeats === currentlyRequested) {
      return;
    }

    if (numSeats > currentlyRequested) {
      const additionalSeatsNeeded = numSeats - currentlyRequested;

      // Find all available seats (not requested and not occupied)
      const availableSeats = currentSeats
        .filter(
          (seat) =>
            seat.status === "available" && !requestedSeats.includes(seat.id)
        )
        .map((seat) => seat.id);

      if (availableSeats.length < additionalSeatsNeeded) {
        if (availableSeats.length === 0) {
          setMessage("No seats available in this class");
        } else {
          setMessage(
            `Only ${availableSeats.length} additional seats are available in this class`
          );
        }
        return;
      }

      // Random selection of additional seats
      const shuffledAvailable = [...availableSeats].sort(
        () => Math.random() - 0.5
      );
      const newSeatsToAdd = shuffledAvailable.slice(0, additionalSeatsNeeded);

      // Keep already requested seats and add new ones
      setRequestedSeats([...requestedSeats, ...newSeatsToAdd]);
    } else {
      // Reduce seats: randomly remove from those already requested
      const seatsToRemove = currentlyRequested - numSeats;

      // Random selection of seats to remove from those already requested
      const shuffledRequested = [...requestedSeats].sort(
        () => Math.random() - 0.5
      );
      const seatsToKeep = shuffledRequested.slice(0, numSeats);

      setRequestedSeats(seatsToKeep);
    }
  };

  const handleConfirm = async () => {
    if (requestedSeats.length === 0) {
      setMessage("Please select at least one seat");
      return;
    }
    if (selectedClass === "first" && !user.isTotp) {
      setMessage("2FA verification required for first class reservations");
      return;
    }
    try {
      const userReservations = await API.createUserReservation(
        selectedClass,
        requestedSeats
      );
      setRequestedSeats([]);
      setIsNewReservation(false);
      setReservations(userReservations);
      if (onSeatUpdate) onSeatUpdate();
      setMessage("");
    } catch (error) {
      console.error("Error creating reservation:", error);
      if (
        error.message.includes("no longer available") ||
        error.message.includes("conflict")
      ) {
        const conflictedSeats =
          error.conflictedSeats && error.conflictedSeats.length > 0
            ? error.conflictedSeats
            : requestedSeats;
        setConflictSeats(conflictedSeats);
        setRequestedSeats([]);
        setMessage(
          `Reservation failed: Seats (${conflictedSeats.join(
            ", "
          )}) were occupied by other users while you were selecting. Please try again with different seats.`
        );
        setTimeout(async () => {
          if (onSeatUpdate) await onSeatUpdate();
        }, 100);
        setTimeout(() => {
          setConflictSeats([]);
        }, 7000);
      } else {
        setMessage(error.message || "Error creating reservation");
      }
    }
  };

  const handleDelete = async () => {
    if (!currentReservation) {
      setMessage("No reservation selected");
      return;
    }

    // Show confirmation modal instead of browser confirm
    setShowConfirmModal(true);
  };

  const handleConfirmDelete = async () => {
    setShowConfirmModal(false);
    try {
      const userReservations = await API.deleteUserReservation(
        currentReservation.id
      );
      setCurrentReservation(null);
      setRequestedSeats([]);
      setReservations(userReservations);
      if (onSeatUpdate) onSeatUpdate();
      setMessage("");
    } catch (error) {
      console.error("Error deleting reservation:", error);
      setMessage(error.message || "Error deleting reservation");
    }
  };

  const handleClassSelect = (newClass) => {
    setSelectedClass(newClass);
    setConflictSeats([]); // Reset conflicts when changing class
    if (isNewReservation) {
      setRequestedSeats([]); // Reset requested seats when changing class
    }
    // If there is a selected reservation and we change class, close the reservation
    if (currentReservation && !isNewReservation) {
      setCurrentReservation(null);
      setRequestedSeats([]);
    }
  };

  // Manage seats with appropriate states based on real data
  const getCurrentSeats = () => {
    // Filter seats by selected class from real data
    let classSeats = seats.filter((seat) => seat.class === selectedClass);

    // Apply states in order of priority
    classSeats = classSeats.map((seat) => {
      // 1. conflict
      if (conflictSeats.includes(seat.id)) {
        return { ...seat, status: "conflict" };
      }

      // 2. If it is a selected existing reservation
      if (currentReservation && currentReservation.seats.includes(seat.id)) {
        return { ...seat, status: "selected" };
      }

      // 3. If it is a new reservation and the seat is requested
      if (isNewReservation && requestedSeats.includes(seat.id)) {
        return { ...seat, status: "requested" };
      }

      // 4. Normal status from server
      return seat;
    });

    return classSeats;
  };

  const currentSeats = getCurrentSeats();

  const handleSeatClick = (seatId) => {
    if (isNewReservation) {
      // Existing behavior: toggle seat in new reservation
      setRequestedSeats((prev) => {
        if (prev.includes(seatId)) {
          return prev.filter((id) => id !== seatId);
        } else {
          return [...prev, seatId];
        }
      });
    } else {
      // New behavior: if I click on an available seat, open a new reservation with that seat selected
      const clickedSeat = currentSeats.find((seat) => seat.id === seatId);
      if (clickedSeat && clickedSeat.status === "available") {
        setIsNewReservation(true);
        setCurrentReservation(null);
        setRequestedSeats([seatId]);
        // Automatically set the class of the clicked seat
        setSelectedClass(clickedSeat.class);
      }
    }
  };

  // Calculate statistics
  const calculateStats = (seats) => {
    const counts = seats.reduce((acc, seat) => {
      acc[seat.status] = (acc[seat.status] || 0) + 1;
      return acc;
    }, {});

    return {
      available: counts.available || 0,
      occupied: counts.occupied || 0,
      user: counts.user || 0,
      selected: counts.selected || 0,
      requested: counts.requested || 0,
      conflict: counts.conflict || 0,
      total: seats.length,
    };
  };

  const stats = calculateStats(currentSeats);

  return (
    <Container fluid>
      {message && (
        <Row>
          <Col>
            <Alert
              className="my-2"
              onClose={() => setMessage("")}
              variant="danger"
              dismissible
            >
              {message}
            </Alert>
          </Col>
        </Row>
      )}
      <Row>
        <ReservationPanel
          selectedClass={selectedClass}
          onClassSelect={handleClassSelect}
          seats={currentSeats}
          onSeatClick={handleSeatClick}
          stats={stats}
          onAutoRequest={handleAutoRequest}
          onConfirm={handleConfirm}
          onDelete={handleDelete}
          readonly={false}
          size="large"
          canDelete={currentReservation !== null}
          isNewReservation={isNewReservation}
          onCancelNewReservation={handleCancelNewReservation}
          currentReservation={currentReservation}
          onCloseReservation={handleCloseReservation}
          requestedSeats={requestedSeats}
          conflictSeats={conflictSeats}
          reservations={reservations}
          onNewReservation={handleNewReservation}
          onSelectReservation={handleSelectReservation}
          currentReservationId={currentReservation?.id}
          user={user}
        />
      </Row>

      <ConfirmationModal
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Reservation"
        message={`Are you sure you want to delete Reservation #${currentReservation?.id}?`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmVariant="danger"
      />
    </Container>
  );
};

export default ReservationPage;
