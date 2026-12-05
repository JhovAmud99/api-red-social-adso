
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    obtenerPublicaciones,
    crearPublicacion,
    editarPublicacion,
    eliminarPublicacion,
    obtenerComentarios,
    crearComentario,
    agregarReaccion
} from "../services/publicacionesService";

import "../styles/HomePage.css";

function HomePage() {
    const navigate = useNavigate();

    const [usuario, setUsuario] = useState(null);
    const [publicaciones, setPublicaciones] = useState([]);
    const [contenido, setContenido] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(true);

    const [comentarios, setComentarios] = useState({});
    const [textoComentarios, setTextoComentarios] = useState({});
    const [comentariosVisibles, setComentariosVisibles] = useState({});

    const [editando, setEditando] = useState(null);
    const [textoEdicion, setTextoEdicion] = useState("");

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem("usuario");
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        if (usuarioGuardado) {
            setUsuario(JSON.parse(usuarioGuardado));
        }

        cargarPublicaciones();
    }, []);

    const mostrarError = (error, mensajeAlternativo) => {
        setMensaje(
            error.response?.data?.mensaje || mensajeAlternativo
        );
    };

    // Consultar publicaciones
    const cargarPublicaciones = async () => {
        try {
            const datos = await obtenerPublicaciones();
            setPublicaciones(datos);
        } catch (error) {
            mostrarError(
                error,
                "No fue posible cargar las publicaciones."
            );
        } finally {
            setCargando(false);
        }
    };

    // Crear publicación
    const manejarPublicacion = async (e) => {
        e.preventDefault();

        if (!contenido.trim()) {
            setMensaje("Escribe algo antes de publicar.");
            return;
        }

        try {
            await crearPublicacion(contenido);
            setContenido("");
            setMensaje("¡Publicación creada correctamente!");
            await cargarPublicaciones();
        } catch (error) {
            mostrarError(error, "No fue posible publicar.");
        }
    };

    // Iniciar edición
    const iniciarEdicion = (publicacion) => {
        setEditando(publicacion.id_publicacion);
        setTextoEdicion(publicacion.contenido);
    };

    // Guardar edición
    const guardarEdicion = async (id) => {
        if (!textoEdicion.trim()) {
            setMensaje("El contenido no puede estar vacío.");
            return;
        }

        try {
            await editarPublicacion(id, textoEdicion);
            setEditando(null);
            setTextoEdicion("");
            setMensaje("Publicación actualizada correctamente.");
            await cargarPublicaciones();
        } catch (error) {
            mostrarError(error, "No fue posible editar.");
        }
    };

    // Eliminar publicación
    const manejarEliminar = async (id) => {
        const confirmar = window.confirm(
            "¿Estás seguro de eliminar esta publicación?"
        );

        if (!confirmar) return;

        try {
            await eliminarPublicacion(id);
            setMensaje("Publicación eliminada correctamente.");
            await cargarPublicaciones();
        } catch (error) {
            mostrarError(error, "No fue posible eliminar.");
        }
    };

    // Consultar comentarios
    const cargarComentarios = async (id) => {
        const datos = await obtenerComentarios(id);

        setComentarios((anteriores) => ({
            ...anteriores,
            [id]: datos
        }));
    };

    // Mostrar u ocultar comentarios
    const mostrarComentarios = async (id) => {
        if (comentariosVisibles[id]) {
            setComentariosVisibles((anteriores) => ({
                ...anteriores,
                [id]: false
            }));
            return;
        }

        try {
            await cargarComentarios(id);

            setComentariosVisibles((anteriores) => ({
                ...anteriores,
                [id]: true
            }));
        } catch (error) {
            mostrarError(error, "No fue posible consultar comentarios.");
        }
    };

    // Crear comentario
    const manejarComentario = async (e, id) => {
        e.preventDefault();

        const texto = textoComentarios[id] || "";

        if (!texto.trim()) {
            setMensaje("Escribe un comentario.");
            return;
        }

        try {
            await crearComentario(id, texto);

            setTextoComentarios((anteriores) => ({
                ...anteriores,
                [id]: ""
            }));

            setMensaje("Comentario creado correctamente.");
            await cargarComentarios(id);
        } catch (error) {
            mostrarError(error, "No fue posible comentar.");
        }
    };

    // Registrar reacción
    const manejarReaccion = async (id) => {
        try {
            const respuesta = await agregarReaccion(
                id,
                "me_gusta"
            );

            setMensaje(
                respuesta.mensaje ||
                "Reacción registrada correctamente."
            );
        } catch (error) {
            mostrarError(error, "No fue posible reaccionar.");
        }
    };

    // Cerrar sesión
    const cerrarSesion = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        navigate("/");
    };

    return (
        <main className="home-container">

            <header className="home-header">
                <h1>Mi Red Social</h1>

                <div>
                    <span>
                        {usuario
                            ? `${usuario.nombres} ${usuario.apellidos}`
                            : "Usuario"}
                    </span>

                    <button onClick={() => navigate("/amigos")}>
                        👥 Amigos
                    </button>

                    <button onClick={() => navigate("/mensajes")}>
                        💬 Mensajes
                    </button>
                    
                    <button onClick={() => navigate("/notificaciones")}>
                        🔔 Notificaciones
                    </button>

                    <button onClick={cerrarSesion}>
                        Cerrar sesión
                    </button>
                </div>
            </header>

            <section className="home-content">

                <h2>Bienvenido a tu comunidad</h2>
                <p>Conecta, comparte y descubre.</p>

                <form
                    className="publication-form"
                    onSubmit={manejarPublicacion}
                >
                    <h3>¿Qué estás pensando?</h3>

                    <textarea
                        value={contenido}
                        onChange={(e) => setContenido(e.target.value)}
                        placeholder="Comparte algo con tu comunidad..."
                        rows="4"
                    />

                    <button type="submit">
                        Publicar
                    </button>
                </form>

                {mensaje && (
                    <p className="home-message" role="status">
                        {mensaje}
                    </p>
                )}

                <section className="publication-list">

                    <h2>Publicaciones recientes</h2>

                    {cargando ? (
                        <p>Cargando publicaciones...</p>
                    ) : publicaciones.length === 0 ? (
                        <p>Aún no hay publicaciones.</p>
                    ) : (
                        publicaciones.map((publicacion) => {
                            const id = publicacion.id_publicacion;

                            const esPropia =
                                usuario &&
                                Number(usuario.id_usuario) ===
                                Number(publicacion.id_usuario);

                            return (
                                <article
                                    className="publication-card"
                                    key={id}
                                >
                                    <h3>
                                        {publicacion.nombres}{" "}
                                        {publicacion.apellidos}
                                    </h3>

                                    {editando === id ? (
                                        <div className="edit-form">

                                            <textarea
                                                value={textoEdicion}
                                                onChange={(e) =>
                                                    setTextoEdicion(
                                                        e.target.value
                                                    )
                                                }
                                                rows="4"
                                            />

                                            <div className="publication-actions">

                                                <button
                                                    onClick={() =>
                                                        guardarEdicion(id)
                                                    }
                                                >
                                                    Guardar
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        setEditando(null)
                                                    }
                                                >
                                                    Cancelar
                                                </button>

                                            </div>
                                        </div>
                                    ) : (
                                        <p>{publicacion.contenido}</p>
                                    )}

                                    <div className="publication-actions">

                                        <button
                                            onClick={() =>
                                                manejarReaccion(id)
                                            }
                                        >
                                            👍 Me gusta
                                        </button>

                                        <button
                                            onClick={() =>
                                                mostrarComentarios(id)
                                            }
                                        >
                                            💬 {comentariosVisibles[id]
                                                ? "Ocultar comentarios"
                                                : "Comentar"}
                                        </button>

                                        {esPropia && editando !== id && (
                                            <>
                                                <button
                                                    onClick={() =>
                                                        iniciarEdicion(
                                                            publicacion
                                                        )
                                                    }
                                                >
                                                    ✏️ Editar
                                                </button>

                                                <button
                                                    className="delete-button"
                                                    onClick={() =>
                                                        manejarEliminar(id)
                                                    }
                                                >
                                                    🗑️ Eliminar
                                                </button>
                                            </>
                                        )}

                                    </div>

                                    {comentariosVisibles[id] && (
                                        <div className="comments-section">

                                            <h4>Comentarios</h4>

                                            {(comentarios[id] || []).length === 0 ? (
                                                <p>Aún no hay comentarios.</p>
                                            ) : (
                                                comentarios[id].map((comentario) => (
                                                    <div
                                                        className="comment-card"
                                                        key={comentario.id_comentario}
                                                    >
                                                        <strong>
                                                            {comentario.nombres}{" "}
                                                            {comentario.apellidos}
                                                        </strong>

                                                        <p>
                                                            {comentario.contenido}
                                                        </p>
                                                    </div>
                                                ))
                                            )}

                                            <form
                                                className="comment-form"
                                                onSubmit={(e) =>
                                                    manejarComentario(e, id)
                                                }
                                            >
                                                <input
                                                    type="text"
                                                    placeholder="Escribe un comentario..."
                                                    value={
                                                        textoComentarios[id] || ""
                                                    }
                                                    onChange={(e) =>
                                                        setTextoComentarios(
                                                            (anteriores) => ({
                                                                ...anteriores,
                                                                [id]: e.target.value
                                                            })
                                                        )
                                                    }
                                                />

                                                <button type="submit">
                                                    Enviar
                                                </button>
                                            </form>

                                        </div>
                                    )}

                                </article>
                            );
                        })
                    )}

                </section>
            </section>
        </main>
    );
}

export default HomePage;
