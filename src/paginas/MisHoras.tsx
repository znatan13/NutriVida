import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cancelarReserva, obtenerMisReservas, obtenerSesion, type Reserva } from "../services/api";

function MisHoras() {
    const navigate = useNavigate();
    const usuario = obtenerSesion();
    const [reservas, setReservas] = useState<Reserva[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [cancelando, setCancelando] = useState<number | null>(null);

    const cargar = () => {
        setCargando(true);
        obtenerMisReservas().then(setReservas).catch(e => setError(e instanceof Error ? e.message : "No se pudieron cargar tus horas.")).finally(() => setCargando(false));
    };
    useEffect(() => { if (!usuario) navigate("/login"); else cargar(); }, []);

    const cancelar = async (id: number) => {
        if (!window.confirm("¿Seguro que deseas cancelar esta hora?")) return;
        setCancelando(id); setError("");
        try { await cancelarReserva(id); cargar(); }
        catch (e) { setError(e instanceof Error ? e.message : "No se pudo cancelar la reserva"); }
        finally { setCancelando(null); }
    };

    if (!usuario) return <div className="alert alert-info">Inicia sesión para consultar tus horas.</div>;
    if (cargando) return <p className="mt-4">Cargando tus horas...</p>;
    const activas = reservas.filter(r => r.estado === "RESERVADA");
    const canceladas = reservas.filter(r => r.estado === "CANCELADA");
    return <div className="container mt-4 text-start" style={{ maxWidth: 900 }}>
        <h2 className="text-center mb-4">Mis horas</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        {activas.length === 0 && <div className="text-center border rounded p-5 mb-4">
            <h4>Todavía no tienes horas reservadas</h4>
            <p className="text-muted">Puedes reservar una consulta o taller desde horarios disponibles.</p>
            <Link className="btn btn-primary" to="/horarios">Ver horarios disponibles</Link>
        </div>}
        {activas.map(r => <div className="card mb-3" key={r.id}><div className="card-body">
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2"><h5>{r.servicioNombre}</h5><span className="badge text-bg-success">Reservada</span></div>
            <p className="mb-1"><strong>Profesional:</strong> {r.trabajadorNombre}</p>
            <p className="mb-3"><strong>Fecha:</strong> {new Date(r.fechaHora).toLocaleString("es-CL", { dateStyle: "long", timeStyle: "short" })}</p>
            <button className="btn btn-outline-danger btn-sm" onClick={() => cancelar(r.id)} disabled={cancelando === r.id}>{cancelando === r.id ? "Cancelando..." : "Cancelar hora"}</button>
        </div></div>)}
        {canceladas.length > 0 && <><h4 className="mt-4">Historial de cancelaciones</h4>{canceladas.map(r => <div className="card mb-2" key={r.id}><div className="card-body text-muted"><strong>{r.servicioNombre}</strong> — {r.trabajadorNombre}<br />{new Date(r.fechaHora).toLocaleString("es-CL")} <span className="badge text-bg-secondary ms-2">Cancelada</span></div></div>)}</>}
    </div>;
}
export default MisHoras;
