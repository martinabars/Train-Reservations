// LoginForm.jsx

import { useState } from "react";
import {
  Form,
  Button,
  Card,
  Container,
  Row,
  Col,
  Alert,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import API from "../API";

// TotpForm component
export const TotpForm = ({ totpSuccessful }) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (code === "" || code.length !== 6) {
        throw new Error(
          "Invalid content in form: either empty or not 6-char long"
        );
      }
      await API.verify2FA(code);
      setError("");
      totpSuccessful();
    } catch (err) {
      setError("Wrong code, please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <Row className="justify-content-center">
        <Col xs={12} md={8} lg={6}>
          <Card>
            <Card.Header className="text-center">
              <h3>
                <i className="bi bi-shield-lock"></i> Second Factor
                Authentication
              </h3>
            </Card.Header>
            <Card.Body>
              <h5 className="text-center mb-4">
                Please enter the code that you read on your device
              </h5>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label className="w-100 text-center">
                    Required for First Class reservations
                  </Form.Label>
                  <Form.Control
                    className="text-center"
                    type="text"
                    placeholder=". . . . . ."
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                    disabled={loading}
                    maxLength={6}
                    pattern="[0-9]{6}"
                  />
                </Form.Group>
                <Button
                  variant="primary"
                  type="submit"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      Verifying...
                    </>
                  ) : (
                    "Validate"
                  )}
                </Button>
                <Button
                  variant="outline-secondary"
                  className="w-100 mt-2"
                  onClick={() => navigate("/reservations")}
                  disabled={loading}
                >
                  Login without 2FA
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

const LoginForm = ({ login }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const credentials = { username, password };

    if (!username) {
      setError("Username cannot be empty");
      setLoading(false);
      return;
    }

    if (!password) {
      setError("Password cannot be empty");
      setLoading(false);
      return;
    }

    try {
      await login(credentials);
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <Container className="mt-4">
        <Row className="justify-content-center">
          <Col xs={12} md={8} lg={6}>
            <Card className="card-violet">
              <Card.Header className="card-header-violet text-center">
                <h3>
                  <i className="bi bi-person-circle text-violet-dark"></i> Login
                </h3>
              </Card.Header>
              <Card.Body>
                {error && <Alert className="alert-violet">{error}</Alert>}

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label className="text-violet-dark fw-medium">
                      Username
                    </Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Enter username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      disabled={loading}
                      className="form-control-violet"
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label className="text-violet-dark fw-medium">
                      Password
                    </Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                      className="form-control-violet"
                    />
                  </Form.Group>

                  <Button
                    className="btn-violet w-100"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2 loading-violet"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Logging in...
                      </>
                    ) : (
                      "Login"
                    )}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default LoginForm;
