const API_USUARIOS = import.meta.env.VITE_USUARIOS_URL || "http://localhost:8081/api";
const API_SERVICIOS = import.meta.env.VITE_SERVICIOS_URL || "http://localhost:8082/api";
const API_TRABAJADORES = import.meta.env.VITE_TRABAJADORES_URL || "http://localhost:8083/api";
const API_MENSAJES = import.meta.env.VITE_MENSAJES_URL || "http://localhost:8084/api";

export interface Trabajador {
    id: number;
    nombre: string;
    imagen: string;
    especialidad: string;
    diasHorario: string;
    horario: string;
}

export interface Servicio {
    id: number;
    tipo: string;
    nombre: string;
    descripcion: string;
    duracion: string;
    modalidad: string;
    profesional: string;
    precio: number;
}

export interface UsuarioSesion {
    id: number;
    nombre: string;
    correo: string;
    rol: "USER" | "ADMIN";
    admin: boolean;
}

export interface AuthResponse {
    token: string;
    id: number;
    nombre: string;
    correo: string;
    rol: "USER" | "ADMIN";
}

async function request<T>(base: string, path: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem("token");
    const headers = new Headers(options.headers);
    if (options.body) headers.set("Content-Type", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    const response = await fetch(`${base}${path}`, { ...options, headers });
    if (!response.ok) {
        let message = "No se pudo completar la solicitud";
        try {
            const error = await response.json();
            message = error.detail || error.message || error.error || message;
        } catch {}
        throw new Error(message);
    }
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
}

export function guardarSesion(data: AuthResponse) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("usuario", JSON.stringify({
        id: data.id,
        nombre: data.nombre,
        correo: data.correo,
        rol: data.rol,
        admin: data.rol === "ADMIN"
    }));
}

export function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
}

export function obtenerSesion(): UsuarioSesion | null {
    try {
        const data = localStorage.getItem("usuario");
        return data ? JSON.parse(data) as UsuarioSesion : null;
    } catch {
        cerrarSesion();
        return null;
    }
}

export async function renovarSesion() {
    if (!localStorage.getItem("token")) return;
    try {
        const data = await request<AuthResponse>(API_USUARIOS, "/auth/refresh", { method: "POST" });
        guardarSesion(data);
    } catch {
        cerrarSesion();
    }
}

export const iniciarSesionApi = (correo: string, contrasenia: string) =>
    request<AuthResponse>(API_USUARIOS, "/auth/login", { method: "POST", body: JSON.stringify({ correo, contrasenia }) });

export const registrarApi = (nombre: string, correo: string, contrasenia: string) =>
    request<AuthResponse>(API_USUARIOS, "/auth/registro", { method: "POST", body: JSON.stringify({ nombre, correo, contrasenia }) });

export const obtenerTrabajadores = () => request<Trabajador[]>(API_TRABAJADORES, "/trabajadores");
export const obtenerTrabajador = (id: number) => request<Trabajador>(API_TRABAJADORES, `/trabajadores/${id}`);
export const crearTrabajador = (data: Omit<Trabajador, "id">) => request<Trabajador>(API_TRABAJADORES, "/trabajadores", { method: "POST", body: JSON.stringify(data) });
export const actualizarTrabajador = (id: number, data: Omit<Trabajador, "id">) => request<Trabajador>(API_TRABAJADORES, `/trabajadores/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const eliminarTrabajador = (id: number) => request<void>(API_TRABAJADORES, `/trabajadores/${id}`, { method: "DELETE" });
export const obtenerServicios = (tipo?: string) => request<Servicio[]>(API_SERVICIOS, tipo ? `/servicios?tipo=${encodeURIComponent(tipo)}` : "/servicios");
export const obtenerServicio = (id: number) => request<Servicio>(API_SERVICIOS, `/servicios/${id}`);
export const crearServicio = (data: Omit<Servicio, "id">) => request<Servicio>(API_SERVICIOS, "/servicios", { method: "POST", body: JSON.stringify(data) });
export const actualizarServicio = (id: number, data: Omit<Servicio, "id">) => request<Servicio>(API_SERVICIOS, `/servicios/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const eliminarServicio = (id: number) => request<void>(API_SERVICIOS, `/servicios/${id}`, { method: "DELETE" });

export interface Reserva {
    id: number;
    correoUsuario: string;
    servicioId: number;
    servicioNombre: string;
    trabajadorId: number;
    trabajadorNombre: string;
    fechaHora: string;
    estado: string;
}

export interface ReservaNueva {
    servicioId: number;
    servicioNombre: string;
    trabajadorId: number;
    trabajadorNombre: string;
    fechaHora: string;
}

export const obtenerMisReservas = () => request<Reserva[]>(API_SERVICIOS, "/reservas/mis-reservas");
export const crearReserva = (data: ReservaNueva) => request<Reserva>(API_SERVICIOS, "/reservas", { method: "POST", body: JSON.stringify(data) });
export const cancelarReserva = (id: number) => request<void>(API_SERVICIOS, `/reservas/${id}`, { method: "DELETE" });

export interface MensajeNuevo { nombre: string; correo: string; asunto: string; contenido: string; }
export const enviarMensaje = (data: MensajeNuevo) => request<{id:number;mensaje:string}>(API_MENSAJES, "/mensajes", { method: "POST", body: JSON.stringify(data) });
