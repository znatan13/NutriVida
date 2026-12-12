import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { guardarSesion, registrarApi } from "../services/api";

function Registro() {
    const navigate = useNavigate();
    const [nombre, setNombre] = useState("");
    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");
    const [confirmarPassword, setConfirmarPassword] = useState("");
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);

    const registrarCuenta = async () => {
        setError("");
        if (!nombre.trim() || !correo.trim() || !password || !confirmarPassword) return setError("Completa todos los campos");
        if (password !== confirmarPassword) return setError("Las contraseñas no coinciden");
        setCargando(true);
        try {
            const data = await registrarApi(nombre.trim(), correo.trim(), password);
            guardarSesion(data);
            navigate("/");
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo crear la cuenta");
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="row justify-content-center mt-5"><div className="col-md-6 col-lg-4"><div className="card"><div className="card-body">
            <h2 className="text-center mb-4">Crear cuenta</h2>
            <div className="mb-3"><label className="form-label">Nombre</label><input type="text" className="form-control" value={nombre} onChange={e => setNombre(e.target.value)} /></div>
            <div className="mb-3"><label className="form-label">Correo</label><input type="email" className="form-control" value={correo} onChange={e => setCorreo(e.target.value)} /></div>
            <div className="mb-3"><label className="form-label">Contraseña</label><input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} /></div>
            <div className="mb-3"><label className="form-label">Confirmar contraseña</label><input type="password" className="form-control" value={confirmarPassword} onChange={e => setConfirmarPassword(e.target.value)} /></div>
            {error && <div className="alert alert-danger">{error}</div>}
            <button className="btn btn-primary w-100" onClick={registrarCuenta} disabled={cargando}>{cargando ? "Registrando..." : "Registrarse"}</button>
            <p className="text-center mt-3 mb-0">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
        </div></div></div></div>
    );
}

export default Registro;
