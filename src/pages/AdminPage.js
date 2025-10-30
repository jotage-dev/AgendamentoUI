// src/pages/AdminPage.js
import React, { useState, useEffect } from "react";
import axios from "axios"; // Importa o axios base
import { format } from "date-fns";
import { useNavigate } from "react-router-dom"; // Para o logout
import "../styles/AdminPage.css"; // Nosso CSS de Admin
import "../styles/BookingPage.css"; // Reutilizamos o CSS do formulário

// --- Constantes ---
const API_URL = "http://localhost:3001/api";
const USER_ID = 2; // Seu ID de admin (Verifique no banco se é 2 mesmo!)

// --- Instância Axios com Interceptor ---
// Cria uma instância do axios que JÁ TEM o token
const api = axios.create({
  baseURL: API_URL,
});
// "Intercepta" CADA requisição e adiciona o token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("proconToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// --- Componente Formulário (Modal) ---
function NewAppointmentForm({ onClose, onSave }) {
  const [formData, setFormData] = useState({
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    clientCpf: "",
    type: "online",
    notes: "",
    date: "",
    time: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Validação simples de data e hora
    if (!formData.date || !formData.time) {
      alert("Por favor, selecione data e hora.");
      return;
    }
    setIsSubmitting(true);

    try {
      const startDatetime = new Date(`${formData.date}T${formData.time}:00`);
      // Valida se a data/hora é válida (evita 'Invalid Date')
      if (isNaN(startDatetime.getTime())) {
        throw new Error("Data ou hora inválida.");
      }

      const bookingData = {
        user_id: USER_ID,
        client_name: formData.clientName,
        client_email: formData.clientEmail,
        client_phone: formData.clientPhone,
        client_cpf: formData.clientCpf,
        start_datetime: startDatetime.toISOString(),
        type: formData.type,
        notes: formData.notes,
      };

      // ****** USA 'api' ******
      await api.post("/booking", bookingData);
      // ****** FIM DA CORREÇÃO ******
      alert("Agendamento criado com sucesso!");
      onSave(); // Fecha modal e atualiza lista
    } catch (error) {
      console.error("Erro no handleSubmit do NewAppointmentForm:", error); // Log detalhado
      const msg =
        error.response?.data?.error ||
        error.message ||
        "Erro ao criar agendamento.";
      alert(`Erro: ${msg}`);
      setIsSubmitting(false); // Garante que o botão reative
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>Novo Agendamento</h3>
        <p>
          Preencha os dados abaixo para criar um novo agendamento manualmente.
        </p>

        <form className="booking-form" onSubmit={handleSubmit}>
          {/* Inputs para Data e Hora */}
          <div className="form-group">
            <label htmlFor="date">Data*</label>
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleFormChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="time">Hora* (ex: 14:30)</label>
            <input
              type="time"
              id="time"
              name="time"
              value={formData.time}
              onChange={handleFormChange}
              required
            />
          </div>

          {/* Campos Cliente */}
          <div className="form-group">
            <label htmlFor="clientName">Nome Completo*</label>
            <input
              type="text"
              id="clientName"
              name="clientName"
              value={formData.clientName}
              onChange={handleFormChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="clientEmail">E-mail*</label>
            <input
              type="email"
              id="clientEmail"
              name="clientEmail"
              value={formData.clientEmail}
              onChange={handleFormChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="clientPhone">Telefone</label>
            <input
              type="tel"
              id="clientPhone"
              name="clientPhone"
              value={formData.clientPhone}
              onChange={handleFormChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="clientCpf">CPF</label>
            <input
              type="text"
              id="clientCpf"
              name="clientCpf"
              value={formData.clientCpf}
              onChange={handleFormChange}
            />
          </div>
          <div className="form-group">
            <label>Tipo de Atendimento*</label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="type"
                  value="online"
                  checked={formData.type === "online"}
                  onChange={handleFormChange}
                />{" "}
                Online
              </label>
              <label>
                <input
                  type="radio"
                  name="type"
                  value="presencial"
                  checked={formData.type === "presencial"}
                  onChange={handleFormChange}
                />{" "}
                Presencial
              </label>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="notes">Observações</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleFormChange}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="back-button"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="confirm-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Salvando..." : "Salvar Agendamento"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- Componente Stats Card ---
function StatsCard({ title, value, color }) {
  const style = { "--card-color": color || "#0F1E31" };
  return (
    <div className="stats-card" style={style}>
      <h3 className="stats-card-title">{title}</h3>
      <p className="stats-card-value">{value}</p>
    </div>
  );
}

// --- Componente Página Principal ---
function AdminPage() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("agendados");
  const [serviceTypeFilter, setServiceTypeFilter] = useState("todos");
  const navigate = useNavigate();

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      // ****** USA 'api' ******
      const response = await api.get(`/booking/schedule/${USER_ID}`);
      // ****** FIM DA CORREÇÃO ******

      const processed = response.data.schedule.map((apt) => {
        const dt = new Date(apt.start_datetime);
        return {
          ...apt,
          date: dt.toISOString().split("T")[0],
          time: dt.toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          isFuture: dt > new Date(),
        };
      });
      setAppointments(processed);
      if (showRefresh) alert("Agenda atualizada!");
    } catch (error) {
      console.error("Erro ao buscar agenda:", error);
      if (error.response && error.response.status === 401) {
        alert("Sua sessão expirou ou token inválido. Faça login novamente.");
        handleLogout(); // Força logout
      } else {
        alert("Não foi possível carregar a agenda.");
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleDelete = async (bookingId) => {
    if (
      !window.confirm(
        "Tem certeza que deseja cancelar este agendamento? O cliente será notificado."
      )
    )
      return;
    try {
      // ****** USA 'api' ******
      await api.delete(`/booking/${bookingId}`);
      // ****** FIM DA CORREÇÃO ******
      alert("Agendamento cancelado com sucesso.");
      fetchSchedule(true); // Atualiza
    } catch (error) {
      console.error("Erro ao cancelar:", error);
      if (error.response && error.response.status === 401) {
        alert("Sua sessão expirou ou token inválido. Faça login novamente.");
        handleLogout();
      } else {
        alert("Não foi possível cancelar o agendamento.");
      }
    }
  };

  const handleSaveNewAppointment = () => {
    setIsFormOpen(false);
    fetchSchedule(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("proconToken");
    navigate("/login");
  };

  // --- Lógica de Filtro e Stats ---
  const filteredAppointments = appointments.filter((apt) => {
    const nameMatch =
      apt.client_name?.toLowerCase().includes(searchQuery.toLowerCase()) ??
      false;
    const cpfMatch = apt.client_cpf?.includes(searchQuery) ?? false;
    const phoneMatch = apt.client_phone?.includes(searchQuery) ?? false;
    const matchesSearch = nameMatch || cpfMatch || phoneMatch;

    let matchesStatus = true;
    if (statusFilter === "agendados") {
      matchesStatus = apt.status === "confirmado" && apt.isFuture;
    } else if (statusFilter === "concluidos") {
      matchesStatus = apt.status === "confirmado" && !apt.isFuture;
    } else if (statusFilter !== "todos") {
      matchesStatus = apt.status === statusFilter;
    }

    const matchesServiceType =
      serviceTypeFilter === "todos" || apt.type === serviceTypeFilter;

    return matchesSearch && matchesStatus && matchesServiceType;
  });

  const stats = {
    agendados: appointments.filter(
      (apt) => apt.status === "confirmado" && apt.isFuture
    ).length,
    concluidos: appointments.filter(
      (apt) => apt.status === "confirmado" && !apt.isFuture
    ).length,
    cancelados: appointments.filter((apt) => apt.status === "cancelado").length,
    total: appointments.length,
  };

  // --- Renderização ---
  if (isLoading) {
    return (
      <div className="admin-container">
        <p>Carregando dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-container">
      {/* Formulário Modal */}
      {isFormOpen && (
        <NewAppointmentForm
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveNewAppointment}
        />
      )}

      {/* Header com botões */}
      <div className="admin-header">
        <h2>Painel Administrativo</h2>
        <div className="admin-header-actions">
          <button onClick={() => fetchSchedule(true)} disabled={isRefreshing}>
            {isRefreshing ? "Atualizando..." : "Atualizar"} 🔄
          </button>
          <button onClick={() => setIsFormOpen(true)}>
            Novo Agendamento ➕
          </button>
          <button onClick={handleLogout} className="cancel-button">
            Sair 🚪
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <StatsCard
          title="Próximos Agendados"
          value={stats.agendados}
          color="#007bff"
        />
        <StatsCard
          title="Atendimentos Concluídos"
          value={stats.concluidos}
          color="#28a745"
        />
        <StatsCard
          title="Cancelados"
          value={stats.cancelados}
          color="#6c757d"
        />
        <StatsCard
          title="Total (Histórico)"
          value={stats.total}
          color="#0F1E31"
        />
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Buscar por nome, CPF ou telefone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="agendados">Próximos Agendados</option>
          <option value="concluidos">Concluídos</option>
          <option value="cancelado">Cancelados</option>
          <option value="todos">Todos (Histórico)</option>
        </select>
        <select
          value={serviceTypeFilter}
          onChange={(e) => setServiceTypeFilter(e.target.value)}
        >
          <option value="todos">Todos os Tipos</option>
          <option value="online">Online</option>
          <option value="presencial">Presencial</option>
        </select>
      </div>

      {/* Tabs */}
      <div className="tabs-list">
        <button
          className={`tab-button ${activeTab === "list" ? "active" : ""}`}
          onClick={() => setActiveTab("list")}
        >
          Lista de Agendamentos
        </button>
        <button
          className={`tab-button ${activeTab === "timeline" ? "active" : ""}`}
          onClick={() => setActiveTab("timeline")}
        >
          Timeline (Em breve)
        </button>
      </div>

      {/* Conteúdo da Tab */}
      {activeTab === "list" && (
        <ul className="schedule-list">
          {filteredAppointments.length === 0 ? (
            <p>Nenhum agendamento encontrado para os filtros selecionados.</p>
          ) : (
            filteredAppointments.map((apt) => (
              <li key={apt.id} className="schedule-item">
                <div className="item-details">
                  <strong>{apt.client_name}</strong>
                  <p>
                    🗓️ {format(new Date(apt.start_datetime), "dd/MM/yyyy")} às{" "}
                    {apt.time}
                  </p>
                  <p>
                    📞 {apt.client_phone || "Não informado"} | ✉️{" "}
                    {apt.client_email}
                  </p>
                  {apt.notes && <p>📝 Obs: {apt.notes}</p>}{" "}
                  {/* Mostra notas se existirem */}
                  <p>
                    <span className={`status-badge status-${apt.status}`}>
                      {apt.status === "confirmado"
                        ? apt.isFuture
                          ? "Agendado"
                          : "Concluído"
                        : apt.status}
                    </span>
                    {/* Mostra o tipo */}
                    <span
                      style={{
                        marginLeft: "10px",
                        fontSize: "0.8rem",
                        color: "#555",
                      }}
                    >
                      ({apt.type})
                    </span>
                  </p>
                </div>
                <div className="item-actions">
                  {apt.status === "confirmado" && apt.isFuture && (
                    <button
                      className="cancel-button"
                      onClick={() => handleDelete(apt.id)}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </li>
            ))
          )}
        </ul>
      )}

      {activeTab === "timeline" && (
        <div
          style={{ padding: "20px", background: "#fff", borderRadius: "8px" }}
        >
          <p>Visualização em Timeline (Em breve)</p>
        </div>
      )}
    </div>
  );
}

export default AdminPage;
