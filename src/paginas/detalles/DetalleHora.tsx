import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { crearReserva, eliminarServicio, obtenerServicio, obtenerSesion, obtenerTrabajadores, type Servicio, type Trabajador } from "../../services/api";

function DetalleHorarios() {
    const { id, tipo } = useParams();
    const navigate = useNavigate();
    const [servicio, setServicio] = useState<Servicio | null>(null);
    const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
    const [trabajadorId, setTrabajadorId] = useState("");
    const [fechaHora, setFechaHora] = useState("");
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [guardando, setGuardando] = useState(false);
    const [eliminando, setEliminando] = useState(false);
    const usuario = obtenerSesion();

    useEffect(() => {
        if (id) obtenerServicio(Number(id)).then(setServicio).catch(() => setError("Servicio no encontrado"));
        obtenerTrabajadores().then(setTrabajadores).catch(() => setError("No se pudieron cargar los profesionales"));
    }, [id]);

    const reservar = async () => {
        if (!usuario) { navigate("/login"); return; }
        const trabajador = trabajadores.find(t => t.id === Number(trabajadorId));
        if (!servicio || !trabajador || !fechaHora) { setError("Selecciona un profesional y una fecha y hora."); return; }
        setGuardando(true); setError(""); setMensaje("");
        try {
            await crearReserva({ servicioId: servicio.id, servicioNombre: servicio.nombre, trabajadorId: trabajador.id, trabajadorNombre: trabajador.nombre, fechaHora });
            setMensaje("Tu hora fue reservada correctamente.");
            setTimeout(() => navigate("/mis-horas"), 900);
        } catch (e) { setError(e instanceof Error ? e.message : "No se pudo reservar la hora"); }
        finally { setGuardando(false); }
    };

    const eliminar = async () => {
        if (!servicio || !window.confirm("¿Eliminar este servicio permanentemente?")) return;
        setEliminando(true);
        try { await eliminarServicio(servicio.id); navigate("/horarios"); }
        catch (e) { setError(e instanceof Error ? e.message : "No se pudo eliminar"); }
        finally { setEliminando(false); }
    };

    if (error && !servicio) return <div className="alert alert-danger">{error}</div>;
    if (!servicio) return <p>Cargando servicio...</p>;

    const minimo = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    return <div className="card mx-auto text-start" style={{ maxWidth: 760 }}><div className="card-body">
        <h2>{servicio.nombre}</h2><p>{servicio.descripcion}</p>
        <p>Duración: {servicio.duracion}<br />Modalidad: {servicio.modalidad}<br />Profesional: {servicio.profesional}<br />Precio: ${servicio.precio}</p>
        <hr />
        <h4>Reservar una hora</h4>
        {!usuario && <div className="alert alert-info">Debes iniciar sesión para reservar una hora.</div>}
        <label className="form-label" htmlFor="trabajadorReserva">Profesional</label>
        <select id="trabajadorReserva" className="form-select mb-3" value={trabajadorId} onChange={e => setTrabajadorId(e.target.value)}>
            <option value="">Selecciona un profesional</option>
            {trabajadores.map(t => <option key={t.id} value={t.id}>{t.nombre} — {t.especialidad}</option>)}
        </select>
        <label className="form-label" htmlFor="fechaReserva">Fecha y hora</label>
        <input id="fechaReserva" className="form-control mb-3" type="datetime-local" min={minimo} value={fechaHora} onChange={e => setFechaHora(e.target.value)} />
        {error && <div className="alert alert-danger">{error}</div>}
        {mensaje && <div className="alert alert-success">{mensaje}</div>}
        <button className="btn btn-secondary me-2" onClick={() => navigate(-1)}>Volver</button>
        <button className="btn btn-primary" onClick={reservar} disabled={guardando || !usuario}>{guardando ? "Reservando..." : "Confirmar reserva"}</button>
        {usuario?.admin && <button className="btn btn-danger d-block mt-3" onClick={eliminar} disabled={eliminando}>{eliminando ? "Eliminando..." : "Eliminar servicio"}</button>}
        <span className="d-none">{tipo}</span>
    </div></div>;
}

export default DetalleHorarios;
