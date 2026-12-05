
import api from "./api";

const obtenerHeaders = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
    }
});

// Consultar conversación
export const obtenerMensajes = async (id_usuario) => {
    const respuesta = await api.get(
        `/mensajes/${id_usuario}`,
        obtenerHeaders()
    );

    return respuesta.data;
};

// Enviar mensaje privado
export const enviarMensaje = async (
    id_destinatario,
    contenido
) => {
    const respuesta = await api.post(
        "/mensajes",
        {
            id_destinatario,
            contenido
        },
        obtenerHeaders()
    );

    return respuesta.data;
};
