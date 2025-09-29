// SeatGrid.jsx

import { useState } from "react";
import { Seat, SeatStats, TrainCarButton } from "./SeatElements";

const SeatGrid = ({
  seats = [],
  onSeatClick,
  readonly = false,
  size = "small",
  stats,
  selectedClass: selectedClassProp,
  simple = false,
  conflictSeats = [],
  onClassChange, // optional callback for parent
}) => {
  // If parent provides selectedClass, use it as controlled, else manage internally
  const [selectedClass, setSelectedClass] = useState(
    selectedClassProp || "first"
  );

  // Keep in sync if prop changes
  if (selectedClassProp && selectedClassProp !== selectedClass) {
    setSelectedClass(selectedClassProp);
  }

  const handleClassSelect = (cls) => {
    setSelectedClass(cls);
    if (onClassChange) onClassChange(cls);
  };

  const classes = [
    { key: "first", label: "First Class" },
    { key: "second", label: "Second Class" },
    { key: "economy", label: "Economy Class" },
  ];

  const classConfig = {
    first: { rows: 10, seatsPerRow: 2 },
    second: { rows: 15, seatsPerRow: 3 },
    economy: { rows: 18, seatsPerRow: 4 },
  };

  const config = classConfig[selectedClass] || classConfig.economy;

  // Define where the aisle should be placed for each class
  const aisleConfig = {
    first: { afterSeat: 1 },
    second: { afterSeat: 2 },
    economy: { afterSeat: 2 },
  };

  const aislePosition = aisleConfig[selectedClass] || aisleConfig.economy;

  // Helper function to render seats with aisle
  const renderSeatsWithAisle = (rowSeats) => {
    const elements = [];
    rowSeats.forEach((seat, seatIndex) => {
      const seatStatus = conflictSeats.includes(seat.id)
        ? "conflict"
        : seat.status;
      elements.push(
        <Seat
          key={seat.id}
          status={seatStatus}
          selected={seat.selected}
          onClick={
            readonly ? undefined : () => onSeatClick && onSeatClick(seat.id)
          }
          readonly={readonly}
          style={{
            width: config.rows > 15 ? "35px" : "45px",
            height: config.rows > 15 ? "30px" : "35px",
            fontSize: config.rows > 15 ? "9px" : "11px",
            padding: "2px",
          }}
        >
          {seat.label || seat.id}
        </Seat>
      );
      if (
        seatIndex === aislePosition.afterSeat - 1 &&
        seatIndex < rowSeats.length - 1
      ) {
        elements.push(
          <div
            key={`aisle-${seat.row}`}
            className="aisle"
            style={{
              width: "100%",
              height: config.rows > 15 ? "30px" : "35px",
              backgroundColor: "transparent",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "10px",
              color: "#adb5bd",
            }}
          >
            <div
              className="aisle"
              style={{
                width: "100%",
                height: "50%",
                backgroundColor: "transparent",
                display: "flex",
                alignItems: "start",
                justifyContent: "center",
                fontSize: "10px",
                color: "#adb5bd",
              }}
            >
              ------------
            </div>
            <div
              className="aisle"
              style={{
                width: "100%",
                height: "50%",
                backgroundColor: "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "10px",
                color: "#adb5bd",
              }}
            >
              ------------
            </div>
          </div>
        );
      }
    });
    return elements;
  };

  // Filter seats for the selected class - ensure seats is always an array
  const currentSeats = Array.isArray(seats)
    ? seats.filter((seat) => seat.class === selectedClass)
    : [];

  const organizeSeatsInRows = (seats) => {
    const rows = [];
    for (let row = 1; row <= config.rows; row++) {
      const rowSeats = seats.filter((seat) => seat.row === row);
      rows.push(rowSeats);
    }
    return rows;
  };

  const seatRows = organizeSeatsInRows(currentSeats);

  // If no seats available, create empty grid for visualization
  if (currentSeats.length === 0) {
    const emptyRows = [];
    for (let row = 1; row <= config.rows; row++) {
      const rowSeats = [];
      for (let seat = 1; seat <= config.seatsPerRow; seat++) {
        const seatId = `${row}${String.fromCharCode(64 + seat)}`;
        const baseStatus = "available";
        const finalStatus = conflictSeats.includes(seatId)
          ? "conflict"
          : baseStatus;
        rowSeats.push({
          id: seatId,
          row,
          seat,
          class: selectedClass,
          status: finalStatus,
        });
      }
      emptyRows.push(rowSeats);
    }
    return (
      <div
        className={`seat-grid w-100 ${
          size === "large" ? "seat-grid-large" : "seat-grid-small"
        }`}
        style={{ padding: "0 20px" }}
      >
        {/* Class selector UI */}
        <div className="class-selector mb-3" style={{ textAlign: "center" }}>
          <div className="train-cars-container mb-3">
            {classes.map((cls) => (
              <TrainCarButton
                key={cls.key}
                selected={cls.key === selectedClass}
                onClick={() => handleClassSelect(cls.key)}
                label={cls.label}
              />
            ))}
          </div>
        </div>
        <div className="d-flex justify-content-center">
          <div className="w-100">
            <div className="train-layout">
              <div className="train-header text-center mb-3">
                <h5>
                  {selectedClass.charAt(0).toUpperCase() +
                    selectedClass.slice(1)}{" "}
                  Class Car
                </h5>
              </div>
              <div
                className="d-flex justify-content-center align-items-start"
                style={{
                  gap: `${config.rows > 15 ? "1px" : "2px"}`,
                  flexWrap: "nowrap",
                  width: "100%",
                }}
              >
                {emptyRows.map((rowSeats, rowIndex) => (
                  <div
                    key={rowIndex + 1}
                    className="seat-column d-flex flex-column align-items-center"
                    style={{
                      minWidth: config.rows > 15 ? "35px" : "45px",
                      flex: "0 0 auto",
                    }}
                  >
                    <span
                      className="row-number mb-1 fw-bold text-center"
                      style={{
                        fontSize: config.rows > 15 ? "10px" : "12px",
                        width: "100%",
                      }}
                    >
                      {rowIndex + 1}
                    </span>
                    <div className="seat-column-seats d-flex flex-column gap-1">
                      {renderSeatsWithAisle(rowSeats)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        {stats && <SeatStats stats={stats} simple={simple} />}
      </div>
    );
  }

  return (
    <div
      className={`seat-grid w-100 ${
        size === "large" ? "seat-grid-large" : "seat-grid-small"
      }`}
      style={{ padding: "0 20px" }}
    >
      <div className="d-flex justify-content-center">
        <div className="w-100">
          <div className="train-layout">
            <div className="train-header text-center mb-3">
              <h5>
                {selectedClass.charAt(0).toUpperCase() + selectedClass.slice(1)}{" "}
                Class Car
              </h5>
            </div>
            <div
              className="d-flex justify-content-center align-items-start"
              style={{
                gap: `${config.rows > 15 ? "1px" : "2px"}`,
                flexWrap: "nowrap",
                width: "100%",
              }}
            >
              {seatRows.map((rowSeats, rowIndex) => {
                if (rowSeats.length === 0) {
                  const emptyRowSeats = [];
                  for (let seat = 1; seat <= config.seatsPerRow; seat++) {
                    const seatId = `${rowIndex + 1}${String.fromCharCode(
                      64 + seat
                    )}`;
                    emptyRowSeats.push({
                      id: seatId,
                      row: rowIndex + 1,
                      seat,
                      class: selectedClass,
                      status: "available",
                    });
                  }
                  rowSeats = emptyRowSeats;
                }
                return (
                  <div
                    key={rowIndex + 1}
                    className="seat-column d-flex flex-column align-items-center"
                    style={{
                      minWidth: config.rows > 15 ? "35px" : "45px",
                      flex: "0 0 auto",
                    }}
                  >
                    <span
                      className="row-number mb-1 fw-bold text-center"
                      style={{
                        fontSize: config.rows > 15 ? "10px" : "12px",
                        width: "100%",
                      }}
                    >
                      {rowIndex + 1}
                    </span>
                    <div className="seat-column-seats d-flex flex-column gap-1">
                      {renderSeatsWithAisle(rowSeats)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      {stats && <SeatStats stats={stats} simple={simple} />}
    </div>
  );
};

export default SeatGrid;
