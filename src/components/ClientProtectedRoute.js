// src/components/ClientProtectedRoute.js
import React from "react";
import { Navigate } from "react-router-dom";

function ClientProtectedRoute({ children }) {
  const token = localStorage.getItem("proconClientToken"); // Verifica o token do CLIENTE

  if (!token) {
    // Se não há token, redireciona para a página de login do CLIENTE
    return <Navigate to="/login-cliente" replace />;
  }

  // Se há um token, renderiza a página de agendamento
  return children;
}

export default ClientProtectedRoute;
