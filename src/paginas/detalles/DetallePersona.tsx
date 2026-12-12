import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { eliminarTrabajador, obtenerSesion, obtenerTrabajador, type Trabajador } from "../../services/api";

function DetalleTrabajadores() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [trabajador, setTrabajador] = useState<Trabajador | null>(null);
    const [error, setError] = useState("");
    const [eliminando, setEliminando] = useState(false);
    const usuario = obtenerSesion();

    useEffect(() => {
        if (id) obtenerTrabajador(Number(id)).then(setTrabajador).catch(() => setError("Profesional no encontrado"));
    }, [id]);

    const eliminar = async () => {
        if (!trabajador || !window.confirm("¿Eliminar este profesional permanentemente?")) return;
        setEliminando(true);
        try { await eliminarTrabajador(trabajador.id); navigate("/trabajadores"); }
        catch (e) { setError(e instanceof Error ? e.message : "No se pudo eliminar"); }
        finally { setEliminando(false); }
    };

    if (error) return <div className="alert alert-danger">{error}</div>;
    if (!trabajador) return <p>Cargando profesional...</p>;

    return <div className="card"><div className="card-body">
        {trabajador.imagen && <img src={trabajador.imagen} alt={trabajador.nombre} />}
        <h2>{trabajador.nombre}</h2><p>Especialidad: {trabajador.especialidad}</p><p>Días de atención: {trabajador.diasHorario}</p><p>Horario: {trabajador.horario}</p>
        <button className="btn btn-secondary me-2" onClick={() => navigate(-1)}>Volver</button>
        <button className="btn btn-primary" onClick={() => navigate("/horarios")}>Tomar Hora</button>
        {usuario?.admin && <button className="btn btn-danger d-block mt-3" onClick={eliminar} disabled={eliminando}>{eliminando ? "Eliminando..." : "Eliminar profesional"}</button>}
    </div></div>;
}

export default DetalleTrabajadores;
