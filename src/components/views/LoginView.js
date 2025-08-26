import React, { useState } from "react";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { useToast } from "../../context/ToastContext";
import { COLORS } from "../../utils/constants"; // Tambahkan import ini

const LoginView = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { push } = useToast();

  const handleLogin = async () => {
    if (!username || !password)
      return push("Harap isi username dan password", "error");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    onLogin({ name: username });
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg,#667eea 0%,#764ba2 100%)",
        padding: 20,
      }}
    >
      <Card style={{ width: 400, maxWidth: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <h2
            style={{
              margin: "0 0 8px 0",
              color: COLORS.text,
              fontWeight: 700,
            }}
          >
            Gas 3KG Manager
          </h2>
          <p
            style={{
              margin: 0,
              color: COLORS.secondary,
              fontSize: 14,
            }}
          >
            Silakan login untuk melanjutkan
          </p>
        </div>
        <div style={{ marginBottom: 16 }}>
          <Input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div style={{ marginBottom: 24 }}>
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button
          primary
          onClick={handleLogin}
          disabled={loading}
          style={{ width: "100%" }}
        >
          {loading ? "Loading..." : "Login"}
        </Button>
      </Card>
    </div>
  );
};

export default LoginView;
