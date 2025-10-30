// src/pages/ClientLoginPage.js
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "../styles/LoginPage.css"; // Reutilizaremos o CSS do login do admin

const API_URL = "http://localhost:3001/api";

function ClientLoginPage() {
  const [clientCpf, setClientCpf] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await axios.post(`${API_URL}/client/login`, {
        clientCpf,
        password,
      });

      localStorage.setItem("proconClientToken", response.data.token);

      navigate("/"); 
    } catch (err) {
      setError("CPF ou senha inválidos.");
      setIsLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-container">
        <h2>Login do Cidadão</h2>
        <p>Acesse para agendar seu atendimento.</p>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="clientCpf">CPF</label>
            <input
              type="text"
              id="clientCpf"
              placeholder="000.000.000-00"
              value={clientCpf}
              onChange={(e) => setClientCpf(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Senha</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-button" disabled={isLoading}>
            {isLoading ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: "20px" }}>
          Não tem cadastro? <Link to="/register">Cadastre-se aqui</Link>
        </p>
      </div>
    </div>
  );
}
export default ClientLoginPage;
