import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { eliminarServicio, obtenerServicio, obtenerSesion, type Servicio } from "../../services/api";

function DetalleHorarios() {
    const { id, tipo } = useParams();
    const navigate = useNavigate();
    const [servicio, setServicio] = useState<Servicio | null>(null);
    const [error, setError] = useState("");
    const [eliminando, setEliminando] = useState(false);
    const usuario = obtenerSesion();

    useEffect(() => {
        if (id) obtenerServicio(Number(id)).then(setServicio).catch(() => setError("Servicio no encontrado"));
    }, [id]);

    const eliminar = async () => {
        if (!servicio || !window.confirm("¿Eliminar este servicio permanentemente?")) return;
        setEliminando(true);
        try { await eliminarServicio(servicio.id); navigate("/horarios"); }
        catch (e) { setError(e instanceof Error ? e.message : "No se pudo eliminar"); }
        finally { setEliminando(false); }
    };

    if (error) return <div className="alert alert-danger">{error}</div>;
    if (!servicio) return <p>Cargando servicio...</p>;

    return <div className="card"><div className="card-body">
        <h2>{servicio.nombre}</h2><p>{servicio.descripcion}</p><p>Duración: {servicio.duracion}</p><p>Modalidad: {servicio.modalidad}</p><p>Profesional: {servicio.profesional}</p><p>Precio: ${servicio.precio}</p>
        <button className="btn btn-secondary me-2" onClick={() => navigate(-1)}>Volver</button>
        <button className="btn btn-primary" onClick={() => navigate("/trabajadores")}>Ver profesionales</button>
        {usuario?.admin && <button className="btn btn-danger d-block mt-3" onClick={eliminar} disabled={eliminando}>{eliminando ? "Eliminando..." : "Eliminar servicio"}</button>}
        <span className="d-none">{tipo}</span>
    </div></div>;
}

export default DetalleHorarios;
