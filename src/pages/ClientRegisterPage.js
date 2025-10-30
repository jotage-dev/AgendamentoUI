// src/pages/ClientRegisterPage.js
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "../styles/LoginPage.css";

const API_URL = "http://localhost:3001/api";

function ClientRegisterPage() {
  const [formData, setFormData] = useState({
    clientName: "",
    clientEmail: "",
    clientCpf: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("As senhas não conferem.");
      return;
    }

    const allowedDomains = [
      "gmail.com",
      "hotmail.com",
      "outlook.com",
      "icloud.com",
      "yahoo.com",
      "live.com",
      "bol.com.br",
      "uol.com.br",
      "terra.com.br",
      "yahoo.com.br",
      "hotmail.com.br",
      "outlook.com.br",
    ];

    try {
      const emailDomain = formData.clientEmail.split("@")[1].toLowerCase();

      if (!allowedDomains.includes(emailDomain)) {
        setError(
          "Email inválido. Por favor, use um provedor de e-mail comum (Gmail, Hotmail, Outlook, etc.)."
        );
        return; 
      }
    } catch (err) {
      setError("Formato de e-mail inválido.");
      return;
    }

    setIsLoading(true);

    try {
      await axios.post(`${API_URL}/client/register`, {
        clientName: formData.clientName,
        clientEmail: formData.clientEmail,
        clientCpf: formData.clientCpf,
        password: formData.password,
      });

      // 2. Sucesso!
      alert(
        "Cadastro realizado com sucesso! Você será redirecionado para o login."
      );
      navigate("/login-cliente"); // Manda para o login
    } catch (err) {
      const msg =
        err.response?.data?.error || "Não foi possível realizar o cadastro.";
      setError(msg); // Ex: "CPF inválido" ou "Email já cadastrado"
      setIsLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-container" style={{ maxWidth: "550px" }}>
        <h2>Cadastro do Cidadão</h2>
        <p>Crie sua conta para agendar um atendimento.</p>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="clientName">Nome Completo*</label>
            <input
              type="text"
              name="clientName"
              value={formData.clientName}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="clientEmail">Email*</label>
            <input
              type="email"
              name="clientEmail"
              value={formData.clientEmail}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="clientCpf">CPF*</label>
            <input
              type="text"
              name="clientCpf"
              placeholder="000.000.000-00"
              value={formData.clientCpf}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Senha*</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirmar Senha*</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-button" disabled={isLoading}>
            {isLoading ? "Cadastrando..." : "Criar Conta"}
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: "20px" }}>
          Já tem conta? <Link to="/login-cliente">Faça o login</Link>
        </p>
      </div>
    </div>
  );
}
export default ClientRegisterPage;
