import React from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header"; 

import LoginPage from "./pages/LoginPage"; 
import ClientLoginPage from "./pages/ClientLoginPage"; 
import ClientRegisterPage from "./pages/ClientRegisterPage"; 
import BookingPage from "./pages/BookingPage"; 
import AdminPage from "./pages/AdminPage"; 
import ProtectedRoute from "./components/ProtectedRoute"; 

function App() {
  return (
    <div className="app-wrapper">
      <Header />
      <main className="main-content">
        <Routes>
          {/* Rotas Públicas */}
          <Route path="/" element={<BookingPage />} />{" "}
          {/* <-- MUDANÇA PRINCIPAL */}
          <Route path="/login-admin" element={<LoginPage />} />
          <Route path="/login-cliente" element={<ClientLoginPage />} />
          <Route path="/register" element={<ClientRegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          {/* Rota Protegida do ADMIN */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
