import React from 'react';
import { Link } from 'react-router-dom'; // Link é o <a> do React Router
import '../styles/Header.css'; // Vamos criar este CSS

function Header() {
  return (
    <header className="header-procon">
      <div className="header-content">
        <h1>Procon Agendamentos</h1>
        <nav>
          <Link to="/">Fazer Agendamento</Link>
          <Link to="/admin">Área do Admin</Link>
        </nav>
      </div>
    </header>
  );
}
export default Header;