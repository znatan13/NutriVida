import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { obtenerServicios, type Servicio } from "../../services/api";

interface Props { tipo: string; ruta: string; }

function ListaServicios({ tipo, ruta }: Props) {
    const navigate = useNavigate();
    const [servicios, setServicios] = useState<Servicio[]>([]);
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        setCargando(true);
        obtenerServicios(tipo).then(setServicios).catch(() => setError("No se pudieron cargar los servicios. Comprueba que el backend esté iniciado.")).finally(() => setCargando(false));
    }, [tipo]);

    if (error) return <div className="alert alert-danger">{error}</div>;
    if (cargando) return <p>Cargando servicios...</p>;
    if (!servicios.length) return <p>No hay servicios registrados en esta categoría.</p>;

    return <div className="row">{servicios.map(servicio => <div className="col-sm-6 mb-3" key={servicio.id}>
        <div className="card h-100"><img src={`/imagenes/servicios/${servicio.tipo.toLowerCase()}.jpg`} className="card-img-top" alt={servicio.tipo} style={{ height: 170, objectFit: "cover" }} onError={e => { e.currentTarget.src = "public/imagenes/servicios/consultas.jpg"; }} /><div className="card-body">
            <h5 className="card-title">{servicio.nombre}</h5>
            <p className="card-text">{servicio.descripcion}<br />Modalidad: {servicio.modalidad}.<br />Precio: ${servicio.precio}.<br />Duración: {servicio.duracion}.<br />Profesional: {servicio.profesional}</p>
            <button className="btn btn-primary" onClick={() => navigate(`/horario/${ruta}/${servicio.id}`)}>Tomar hora</button>
        </div></div>
    </div>)}</div>;
}

export default ListaServicios;
