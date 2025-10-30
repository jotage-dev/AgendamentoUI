import React, { useState, useEffect } from "react";
import Calendar from "react-calendar";
import axios from "axios";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import "../styles/BookingPage.css";
import "react-calendar/dist/Calendar.css";

const API_URL = "http://localhost:3001/api";
const USER_ID_PROCON = 1;

const api = axios.create({ baseURL: API_URL });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("proconClientToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function BookingForm({ date, slot, onBack, onSuccess }) {
  const [formData, setFormData] = useState({ type: "online", notes: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const [hours, minutes] = slot.split(":").map(Number);
    const startDatetime = new Date(date);
    startDatetime.setHours(hours, minutes, 0, 0);

    const bookingData = {
      user_id: USER_ID_PROCON,
      start_datetime: startDatetime.toISOString(),
      type: formData.type,
      notes: formData.notes,
    };

    try {
      await api.post("/booking", bookingData);
      onSuccess();
      alert("Agendamento confirmado com sucesso!");
    } catch (error) {
      const msg = error.response?.data?.error || "Erro ao agendar.";
      if (error.response && error.response.status === 401) {
        alert("Sua sessão expirou. Faça login novamente.");
        localStorage.removeItem("proconClientToken");
        window.location.href = "/login-cliente";
      } else {
        alert(`Erro: ${msg}`);
      }
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <h3>Confirmar Agendamento</h3>
      <p>
        Data: <strong>{format(date, "dd/MM/yyyy")}</strong> | Horário:{" "}
        <strong>{slot}</strong>
      </p>
      <form className="booking-form" onSubmit={handleSubmit}>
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
            <label>
              <input
                type="radio"
                name="type"
                value="reclamacao"
                checked={formData.type === "reclamacao"}
                onChange={handleFormChange}
              />{" "}
              Reclamação
            </label>
            <label>
              <input
                type="radio"
                name="type"
                value="conciliacao"
                checked={formData.type === "conciliacao"}
                onChange={handleFormChange}
              />{" "}
              Conciliação
            </label>
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="notes">Observações</label>
          <textarea
            id="notes"
            name="notes"
            placeholder="Descreva brevemente o motivo..."
            value={formData.notes}
            onChange={handleFormChange}
          />
        </div>
        <div className="form-actions">
          <button
            type="button"
            className="back-button"
            onClick={onBack}
            disabled={isSubmitting}
          >
            Voltar
          </button>
          <button
            type="submit"
            className="confirm-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Agendando..." : "Confirmar"}
          </button>
        </div>
      </form>
    </>
  );
}

function SlotList({ slots, onSlotClick, isLoading }) {
  if (isLoading) return <p>Carregando horários...</p>;
  if (slots.length === 0)
    return <p>Nenhum horário disponível para este dia.</p>;
  return (
    <div className="slots-grid">
      {slots.map((slot) => (
        <button
          key={slot}
          className="slot-button"
          onClick={() => onSlotClick(slot)}
        >
          {slot}
        </button>
      ))}
    </div>
  );
}

function BookingSuccess({ date, slot }) {
  return (
    <div className="success-message">
      <h3>Agendamento Confirmado!</h3>
      <p>Você receberá um e-mail com os detalhes.</p>
      <p>
        Data: <strong>{format(date, "dd/MM/yyyy")}</strong> | Horário:{" "}
        <strong>{slot}</strong>
      </p>
    </div>
  );
}

function BookingPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [availableSlots, setAvailableSlots] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!bookingSuccess) fetchAvailability();
  }, [selectedDate, bookingSuccess]);

  const fetchAvailability = async () => {
    setIsLoading(true);
    setAvailableSlots([]);
    try {
      const formattedDate = format(selectedDate, "yyyy-MM-dd");
      const response = await axios.get(
        `${API_URL}/availability/${USER_ID_PROCON}?date=${formattedDate}`
      );

      const slotsFromApi = response.data.availableSlots;
      const now = new Date();

      const isToday =
        format(selectedDate, "yyyy-MM-dd") === format(now, "yyyy-MM-dd");

      let finalSlots = slotsFromApi;

      if (isToday) {
        // 2. Se for hoje, filtra os horários
        finalSlots = slotsFromApi.filter((slot) => {
          const [hour, minute] = slot.split(":");
          const slotTime = new Date(selectedDate);
          slotTime.setHours(hour, minute, 0, 0);

          return slotTime > now;
        });
      }

      setAvailableSlots(finalSlots);
      // --- FIM DA CORREÇÃO ---
    } catch (error) {
      console.error("Erro ao buscar horários:", error);
      alert("Não foi possível carregar os horários disponíveis.");
    } finally {
      setIsLoading(false);
    }
  };
  // --- FIM DA MUDANÇA ---

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setBookingSuccess(false);
  };

  // handleSlotClick (Não muda)
  const handleSlotClick = (slot) => {
    const token = localStorage.getItem("proconClientToken");
    if (token) {
      setSelectedSlot(slot);
    } else {
      alert(
        "Você precisa fazer login ou se cadastrar para agendar um horário."
      );
      navigate("/login-cliente");
    }
  };

  // renderSlotsContent (Não muda)
  const renderSlotsContent = () => {
    if (bookingSuccess) {
      return <BookingSuccess date={selectedDate} slot={selectedSlot} />;
    }
    if (selectedSlot) {
      return (
        <BookingForm
          date={selectedDate}
          slot={selectedSlot}
          onBack={() => setSelectedSlot(null)}
          onSuccess={() => setBookingSuccess(true)}
        />
      );
    }
    return (
      <>
        <p>Para: {format(selectedDate, "dd/MM/yyyy")}</p>
        <SlotList
          slots={availableSlots}
          isLoading={isLoading}
          onSlotClick={handleSlotClick}
        />
      </>
    );
  };

  return (
    <div className="app-container">
      <div className="calendar-container">
        <h2>Selecione uma Data</h2>
        <Calendar
          onChange={handleDateChange}
          value={selectedDate}
          minDate={new Date(new Date().setHours(0, 0, 0, 0))} // Previne dias passados
        />
      </div>
      <div className="slots-container">
        <h2>
          {bookingSuccess
            ? "Sucesso!"
            : selectedSlot
            ? "Confirmar Dados"
            : "Horários Disponíveis"}
        </h2>
        {renderSlotsContent()}
      </div>
    </div>
  );
}

export default BookingPage;
