
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { obtenerAmistades } from "../services/amistadesService";

import {
    obtenerMensajes,
    enviarMensaje
} from "../services/mensajesService";

import "../styles/MensajesPage.css";

function MensajesPage() {
    const navigate = useNavigate();

    const usuario = JSON.parse(
        localStorage.getItem("usuario") || "null"
    );

    const [amigos, setAmigos] = useState([]);
    const [seleccionado, setSeleccionado] = useState(null);
    const [mensajes, setMensajes] = useState([]);
    const [contenido, setContenido] = useState("");
    const [aviso, setAviso] = useState("");
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        if (!localStorage.getItem("token") || !usuario) {
            navigate("/");
            return;
        }

        cargarAmigos();
    }, []);

    const cargarAmigos = async () => {
        try {
            const datos = await obtenerAmistades();

            setAmigos(
                datos.filter(
                    (a) => a.estado === "aceptada"
                )
            );
        } catch (error) {
            setAviso("No fue posible cargar los amigos.");
        }
    };

    useEffect(() => {
        if (!seleccionado) return;

        let activo = true;

        const cargarConversacion = async () => {
            try {
                const datos = await obtenerMensajes(
                    seleccionado.id_usuario
                );

                if (activo) {
                    setMensajes(datos);
                }
            } catch (error) {
                if (activo) {
                    setAviso(
                        "No fue posible consultar los mensajes."
                    );
                }
            }
        };

        cargarConversacion();

        const intervalo = setInterval(
            cargarConversacion,
            3000
        );

        return () => {
            activo = false;
            clearInterval(intervalo);
        };
    }, [seleccionado]);

    const abrirConversacion = (amigo) => {
        setMensajes([]);
        setContenido("");
        setAviso("");
        setSeleccionado(amigo);
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();

        if (!seleccionado || enviando) return;

        if (!contenido.trim()) {
            setAviso("Escribe un mensaje antes de enviarlo.");
            return;
        }

        setEnviando(true);

        try {
            const respuesta = await enviarMensaje(
                seleccionado.id_usuario,
                contenido.trim()
            );

            setContenido("");
            setAviso(respuesta.mensaje);

            const datos = await obtenerMensajes(
                seleccionado.id_usuario
            );

            setMensajes(datos);

        } catch (error) {
            setAviso(
                error.response?.data?.mensaje ||
                "No fue posible completar la operación."
            );
        } finally {
            setEnviando(false);
        }
    };

    return (
        <main className="mensajes-container">

            <header className="mensajes-header">
                <h1>Mi Red Social - Mensajes</h1>

                <button onClick={() => navigate("/inicio")}>
                    Volver al inicio
                </button>
            </header>

            {aviso && (
                <p className="mensajes-aviso">{aviso}</p>
            )}

            <section className="mensajes-layout">

                <aside className="mensajes-amigos">

                    <h2>Mis amigos</h2>

                    {amigos.length === 0 && (
                        <p>No tienes amigos agregados.</p>
                    )}

                    {amigos.map((amigo) => (
                        <button
                            key={amigo.id_amistad}
                            disabled={enviando}
                            className={
                                seleccionado?.id_usuario ===
                                amigo.id_usuario
                                    ? "amigo-activo"
                                    : ""
                            }
                            onClick={() =>
                                abrirConversacion(amigo)
                            }
                        >
                            👤 {amigo.nombres}{" "}
                            {amigo.apellidos}
                        </button>
                    ))}

                </aside>

                <section className="mensajes-chat">

                    {!seleccionado ? (
                        <p className="chat-vacio">
                            Selecciona un amigo para comenzar
                            una conversación.
                        </p>
                    ) : (
                        <>
                            <h2>
                                {seleccionado.nombres}{" "}
                                {seleccionado.apellidos}
                            </h2>

                            <div className="chat-conversacion">

                                {mensajes.length === 0 && (
                                    <p>
                                        Aún no hay mensajes.
                                        ¡Inicia la conversación!
                                    </p>
                                )}

                                {mensajes.map((m) => (
                                    <article
                                        key={m.id_mensaje}
                                        className={
                                            Number(m.id_remitente) ===
                                            Number(usuario?.id_usuario)
                                                ? "mensaje-enviado"
                                                : "mensaje-recibido"
                                        }
                                    >
                                        <p>{m.contenido}</p>

                                        <small>
                                            {new Date(
                                                m.fecha_envio
                                            ).toLocaleString("es-CO")}
                                        </small>
                                    </article>
                                ))}

                            </div>

                            <form
                                className="chat-form"
                                onSubmit={manejarEnvio}
                            >
                                <input
                                    type="text"
                                    value={contenido}
                                    disabled={enviando}
                                    onChange={(e) =>
                                        setContenido(e.target.value)
                                    }
                                    placeholder="Escribe un mensaje..."
                                />

                                <button
                                    type="submit"
                                    disabled={enviando}
                                >
                                    {enviando
                                        ? "Enviando..."
                                        : "Enviar"}
                                </button>
                            </form>
                        </>
                    )}

                </section>

            </section>

        </main>
    );
}

export default MensajesPage;
