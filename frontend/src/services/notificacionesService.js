import api from "./api";

// Consultar notificaciones
export const obtenerNotificaciones = async () => {
    const token = localStorage.getItem("token");

    const respuesta = await api.get("/notificaciones", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return respuesta.data;
};

// Marcar una notificación como leída
export const marcarNotificacionLeida = async (id) => {
    const token = localStorage.getItem("token");

    const respuesta = await api.patch(
        `/notificaciones/${id}/leida`,
        {},
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return respuesta.data;
};