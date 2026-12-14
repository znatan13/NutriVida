import { Link, useNavigate } from "react-router-dom";
import { cerrarSesion, obtenerSesion } from "../../services/api";

function Navbar() {
    const navigate = useNavigate();
    const usuario = obtenerSesion();

    const salir = () => {
        cerrarSesion();
        navigate("/");
    };

    return (
        <nav className="navbar navbar-expand bg-info">
            <div className="container">
                <span className="navbar-brand text-white">Nutri-Vida</span>
                <div className="navbar-nav align-items-center">
                    <Link className="nav-link text-white" to="/">Inicio</Link>
                    <Link className="nav-link text-white" to="/horarios">Horarios Disponibles</Link>
                    <Link className="nav-link text-white" to="/trabajadores">Profesionales</Link>
                    <Link className="nav-link text-white" to="/quienessomos">Quienes somos</Link>
                    <Link className="nav-link text-white" to="/mensaje">Contacto</Link>
                    {usuario ? <>
                        <Link className="nav-link text-white" to="/mis-horas">Mis horas</Link>
                        <span className="nav-link text-white">{usuario.nombre} ({usuario.rol})</span>
                        <button className="btn btn-outline-light btn-sm ms-2" onClick={salir}>Cerrar sesión</button>
                    </> : <Link className="nav-link text-white" to="/login">Iniciar sesión</Link>}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
