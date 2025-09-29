// SeatElements.jsx
import { Button, Badge, Stack } from "react-bootstrap";
import "./SeatStats.css";

/* Seat component */
export const Seat = ({
  status = "available",
  selected,
  onClick,
  children,
  style = {},
  readonly = false,
}) => {
  const getVariant = () => {
    switch (status) {
      case "occupied":
        return "danger"; // Red
      case "user":
        return "warning"; // Orange
      case "selected":
        return "primary"; // Blue
      case "requested":
        return "outline-warning"; // Yellow
      case "conflict":
        return "info"; // Light Blue
      case "available":
      default:
        return "success"; // Green
    }
  };

  const getStyle = () => {
    const baseStyle = {
      minWidth: "40px",
      minHeight: "35px",
      fontSize: "10px",
      ...style,
    };
    switch (status) {
      case "occupied":
        return {
          ...baseStyle,
          backgroundColor: "#f80000ff",
          borderColor: "#f80000ff",
          color: "white",
        };
      case "user":
        return {
          ...baseStyle,
          backgroundColor: "#fd7e14",
          borderColor: "#fd7e14",
          color: "white",
        };
      case "selected":
        return {
          ...baseStyle,
          backgroundColor: "#8b5cf6",
          borderColor: "#8b5cf6",
          color: "white",
        };
      case "requested":
        return {
          ...baseStyle,
          backgroundColor: "#ffc107",
          borderColor: "#ffc107",
          color: "black",
        };
      case "conflict":
        return {
          ...baseStyle,
          backgroundColor: "#0dcaf0",
          borderColor: "#0dcaf0",
          color: "black",
        };
      case "available":
      default:
        return {
          ...baseStyle,
          backgroundColor: "#198754",
          borderColor: "#198754",
          color: "white",
        };
    }
  };

  const isDisabled =
    status === "occupied" ||
    status === "user" ||
    status === "selected" ||
    readonly;

  return (
    <Button
      variant={getVariant()}
      size="sm"
      className={`seat ${selected ? "selected" : ""}`}
      onClick={!isDisabled ? onClick : undefined}
      disabled={isDisabled}
      style={getStyle()}
    >
      {children}
    </Button>
  );
};

/* SeatStats component */
export const SeatStats = ({ stats, simple = false }) => (
  <Stack
    direction="horizontal"
    gap={2}
    className="justify-content-center mt-3 flex-wrap"
  >
    <Badge bg="success">Available: {stats.available || 0}</Badge>
    <Badge bg="danger">
      {simple ? "Occupied" : "Occupied by others"}: {stats.occupied || 0}
    </Badge>
    {!simple && (
      <>
        <Badge className="orange-badge">
          Occupied by you: {stats.user || 0}
        </Badge>
        {stats.selected > 0 && (
          <Badge className="purple-badge">
            This reservation: {stats.selected || 0}
          </Badge>
        )}
        <Badge bg="warning" text="dark">
          Requested: {stats.requested || 0}
        </Badge>
        {stats.conflict > 0 && (
          <Badge bg="info">Conflict: {stats.conflict || 0}</Badge>
        )}
      </>
    )}
    <Badge bg="secondary">Total: {stats.total || 0}</Badge>
  </Stack>
);

/* TrainCarButton component */
export const TrainCarButton = ({
  selected,
  onClick,
  label,
  className = "",
}) => {
  return (
    <div
      className={`train-car-button ${selected ? "selected" : ""} ${className}`}
      onClick={onClick}
      style={{
        cursor: "pointer",
        display: "inline-block",
        margin: "0 5px",
      }}
    >
      <svg
        width="100"
        height="60"
        viewBox="0 0 100 60"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Main train car body */}
        <rect
          x="5"
          y="15"
          width="90"
          height="30"
          rx="3"
          ry="3"
          fill={selected ? "#8b5cf6" : "#f8f9fa"}
          stroke={selected ? "#7c3aed" : "#6c757d"}
          strokeWidth="2"
        />
        {/* Windows */}
        <rect
          x="12"
          y="22"
          width="12"
          height="8"
          rx="1"
          fill="#fff"
          stroke="#333"
          strokeWidth="1"
        />
        <rect
          x="28"
          y="22"
          width="12"
          height="8"
          rx="1"
          fill="#fff"
          stroke="#333"
          strokeWidth="1"
        />
        <rect
          x="44"
          y="22"
          width="12"
          height="8"
          rx="1"
          fill="#fff"
          stroke="#333"
          strokeWidth="1"
        />
        <rect
          x="60"
          y="22"
          width="12"
          height="8"
          rx="1"
          fill="#fff"
          stroke="#333"
          strokeWidth="1"
        />
        <rect
          x="76"
          y="22"
          width="12"
          height="8"
          rx="1"
          fill="#fff"
          stroke="#333"
          strokeWidth="1"
        />
        {/* Wheels */}
        <circle
          cx="20"
          cy="50"
          r="6"
          fill="#333"
          stroke="#666"
          strokeWidth="1"
        />
        <circle
          cx="80"
          cy="50"
          r="6"
          fill="#333"
          stroke="#666"
          strokeWidth="1"
        />
        {/* Wheel centers */}
        <circle cx="20" cy="50" r="3" fill="#666" />
        <circle cx="80" cy="50" r="3" fill="#666" />
        {/* Coupling connections */}
        <rect x="0" y="28" width="8" height="4" fill="#666" />
        <rect x="92" y="28" width="8" height="4" fill="#666" />
      </svg>
      <div
        className="car-label"
        style={{
          textAlign: "center",
          fontSize: "12px",
          marginTop: "5px",
          fontWeight: selected ? "600" : "400",
          color: selected ? "#7c3aed" : "#333",
        }}
      >
        {label}
      </div>
    </div>
  );
};
