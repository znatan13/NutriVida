import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { eliminarTrabajador, obtenerSesion, obtenerTrabajador, type Trabajador } from "../../services/api";

function DetalleTrabajadores() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [Trabajadores, setTrabajador] = useState<Trabajador | null>(null);
    const [error, setError] = useState("");
    const [eliminando, setEliminando] = useState(false);
    const usuario = obtenerSesion();

    useEffect(() => {
        if (id) obtenerTrabajador(Number(id)).then(setTrabajador).catch(() => setError("Profesional no encontrado"));
    }, [id]);

    const eliminar = async () => {
        if (!Trabajadores || !window.confirm("¿Eliminar este profesional permanentemente?")) return;
        setEliminando(true);
        try { await eliminarTrabajador(Trabajadores.id); navigate("/trabajadores"); }
        catch (e) { setError(e instanceof Error ? e.message : "No se pudo eliminar"); }
        finally { setEliminando(false); }
    };

    if (error) return <div className="alert alert-danger">{error}</div>;
    if (!Trabajadores) return <p>Cargando profesional...</p>;

    return <div className="card"><div className="card-body">
        <img src={Trabajadores.imagen} alt={Trabajadores.nombre} className="img-fluid rounded mb-3" style={{ maxHeight: 320, objectFit: "cover" }} />
        <h2>{Trabajadores.nombre}</h2><p>Especialidad: {Trabajadores.especialidad}</p><p>Días de atención: {Trabajadores.diasHorario}</p><p>Horario: {Trabajadores.horario}</p>
        <button className="btn btn-secondary me-2" onClick={() => navigate(-1)}>Volver</button>
        <button className="btn btn-primary" onClick={() => navigate("/horarios")}>Tomar Hora</button>
        {usuario?.admin && <button className="btn btn-danger d-block mt-3" onClick={eliminar} disabled={eliminando}>{eliminando ? "Eliminando..." : "Eliminar profesional"}</button>}
    </div></div>;
}

export default DetalleTrabajadores;
