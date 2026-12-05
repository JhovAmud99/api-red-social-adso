
import api from "./api";

// Obtener el token de autenticación
const obtenerHeaders = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
    }
});

// Consultar publicaciones
export const obtenerPublicaciones = async () => {
    const respuesta = await api.get(
        "/publicaciones",
        obtenerHeaders()
    );

    return respuesta.data;
};

// Crear una publicación
export const crearPublicacion = async (contenido) => {
    const respuesta = await api.post(
        "/publicaciones",
        { contenido },
        obtenerHeaders()
    );

    return respuesta.data;
};

// Editar una publicación
export const editarPublicacion = async (id, contenido) => {
    const respuesta = await api.put(
        `/publicaciones/${id}`,
        { contenido },
        obtenerHeaders()
    );

    return respuesta.data;
};

// Eliminar una publicación
export const eliminarPublicacion = async (id) => {
    const respuesta = await api.delete(
        `/publicaciones/${id}`,
        obtenerHeaders()
    );

    return respuesta.data;
};

// Consultar comentarios
export const obtenerComentarios = async (id) => {
    const respuesta = await api.get(
        `/publicaciones/${id}/comentarios`,
        obtenerHeaders()
    );

    return respuesta.data;
};

// Crear un comentario
export const crearComentario = async (id, contenido) => {
    const respuesta = await api.post(
        `/publicaciones/${id}/comentarios`,
        { contenido },
        obtenerHeaders()
    );

    return respuesta.data;
};

// Agregar una reacción
export const agregarReaccion = async (id, tipo) => {
    const respuesta = await api.post(
        `/publicaciones/${id}/reacciones`,
        { tipo },
        obtenerHeaders()
    );

    return respuesta.data;
};

// Eliminar una reacción
export const eliminarReaccion = async (id) => {
    const respuesta = await api.delete(
        `/publicaciones/${id}/reacciones`,
        obtenerHeaders()
    );

    return respuesta.data;
};
