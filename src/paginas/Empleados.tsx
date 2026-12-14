import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { obtenerTrabajadores, type Trabajador } from "../services/api";

function ListaTrabajadores() {
    const navigate = useNavigate();
    const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        obtenerTrabajadores().then(setTrabajadores).catch(() => setError("No se pudieron cargar los profesionales. Comprueba que el backend esté iniciado."));
    }, []);

    if (error) return <div className="alert alert-danger mt-3">{error}</div>;
    if (!trabajadores.length) return <p className="mt-3">Cargando profesionales...</p>;

    return <div className="row">{trabajadores.map(trabajador => <div className="col-sm-6 mb-3" key={trabajador.id}>
        <div className="card h-100"><div className="card-body">
            <img src={trabajador.imagen} alt={trabajador.nombre} className="img-fluid rounded mb-3" style={{ width: "100%", height: 220, objectFit: "cover" }} />
            <h5 className="card-title">{trabajador.nombre}</h5>
            <p className="card-text">Especialidad: {trabajador.especialidad}<br />Días: {trabajador.diasHorario}<br />Horario: {trabajador.horario}</p>
            <button className="btn btn-primary" onClick={() => navigate(`/trabajador/${trabajador.id}`)}>Ver detalle</button>
        </div></div>
    </div>)}</div>;
}

export default ListaTrabajadores;
