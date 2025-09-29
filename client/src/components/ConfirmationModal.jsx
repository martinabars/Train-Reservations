// ConfirmationModal.jsx

import { Modal, Button } from "react-bootstrap";

const ConfirmationModal = ({
  show,
  onHide,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmVariant = "danger",
}) => {
  // Determine button class based on variant
  const getButtonClass = (variant) => {
    switch (variant) {
      case "violet":
        return "btn-violet";
      case "primary":
        return "btn-violet";
      default:
        return `btn-${variant}`;
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton className="card-header-violet">
        <Modal.Title className="text-violet-dark">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="bg-white">
        <p className="text-dark">{message}</p>
      </Modal.Body>
      <Modal.Footer className="bg-light">
        <Button variant="outline-secondary" onClick={onHide}>
          {cancelText}
        </Button>
        <Button className={getButtonClass(confirmVariant)} onClick={onConfirm}>
          {confirmText}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ConfirmationModal;
