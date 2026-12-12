const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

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

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem("token");
    const headers = new Headers(options.headers);
    if (options.body) headers.set("Content-Type", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    const response = await fetch(`${API_URL}${path}`, { ...options, headers });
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
        const data = await request<AuthResponse>("/auth/refresh", { method: "POST" });
        guardarSesion(data);
    } catch {
        cerrarSesion();
    }
}

export const iniciarSesionApi = (correo: string, contrasenia: string) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify({ correo, contrasenia }) });

export const registrarApi = (nombre: string, correo: string, contrasenia: string) =>
    request<AuthResponse>("/auth/registro", { method: "POST", body: JSON.stringify({ nombre, correo, contrasenia }) });

export const obtenerTrabajadores = () => request<Trabajador[]>("/trabajadores");
export const obtenerTrabajador = (id: number) => request<Trabajador>(`/trabajadores/${id}`);
export const crearTrabajador = (data: Omit<Trabajador, "id">) => request<Trabajador>("/trabajadores", { method: "POST", body: JSON.stringify(data) });
export const actualizarTrabajador = (id: number, data: Omit<Trabajador, "id">) => request<Trabajador>(`/trabajadores/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const eliminarTrabajador = (id: number) => request<void>(`/trabajadores/${id}`, { method: "DELETE" });
export const obtenerServicios = (tipo?: string) => request<Servicio[]>(tipo ? `/servicios?tipo=${encodeURIComponent(tipo)}` : "/servicios");
export const obtenerServicio = (id: number) => request<Servicio>(`/servicios/${id}`);
export const crearServicio = (data: Omit<Servicio, "id">) => request<Servicio>("/servicios", { method: "POST", body: JSON.stringify(data) });
export const actualizarServicio = (id: number, data: Omit<Servicio, "id">) => request<Servicio>(`/servicios/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const eliminarServicio = (id: number) => request<void>(`/servicios/${id}`, { method: "DELETE" });
