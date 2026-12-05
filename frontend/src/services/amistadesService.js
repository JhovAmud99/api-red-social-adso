
import api from "./api";

const obtenerHeaders = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
    }
});

// Consultar usuarios disponibles
export const obtenerUsuarios = async () => {
    const respuesta = await api.get(
        "/usuarios",
        obtenerHeaders()
    );

    return respuesta.data;
};

// Consultar amistades
export const obtenerAmistades = async () => {
    const respuesta = await api.get(
        "/amistades",
        obtenerHeaders()
    );

    return respuesta.data;
};

// Enviar solicitud de amistad
export const enviarSolicitud = async (id_usuario2) => {
    const respuesta = await api.post(
        "/amistades",
        { id_usuario2 },
        obtenerHeaders()
    );

    return respuesta.data;
};

// Aceptar solicitud de amistad
export const aceptarSolicitud = async (id) => {
    const respuesta = await api.patch(
        `/amistades/${id}/aceptar`,
        {},
        obtenerHeaders()
    );

    return respuesta.data;
};
