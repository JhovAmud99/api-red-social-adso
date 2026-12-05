import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    obtenerNotificaciones,
    marcarNotificacionLeida
} from "../services/notificacionesService";

import "../styles/NotificacionesPage.css";

function NotificacionesPage() {
    const navigate = useNavigate();

    const [notificaciones, setNotificaciones] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        cargarNotificaciones();
    }, []);

    const cargarNotificaciones = async () => {
        try {
            const datos = await obtenerNotificaciones();
            setNotificaciones(datos);
        } catch (error) {
            setMensaje(
                error.response?.data?.mensaje ||
                "No fue posible cargar las notificaciones."
            );
        } finally {
            setCargando(false);
        }
    };

    const marcarLeida = async (id) => {
        try {
            await marcarNotificacionLeida(id);
            await cargarNotificaciones();

            setMensaje("Notificación marcada como leída.");
        } catch (error) {
            setMensaje(
                error.response?.data?.mensaje ||
                "No fue posible actualizar la notificación."
            );
        }
    };

    const obtenerIcono = (tipo) => {
        switch (tipo) {
            case "mensaje":
                return "💬";
            case "solicitud_amistad":
                return "👥";
            case "amistad_aceptada":
                return "🤝";
            default:
                return "🔔";
        }
    };

    return (
        <main className="notificaciones-container">

            <header className="notificaciones-header">
                <h1>Mi Red Social - Notificaciones</h1>

                <button onClick={() => navigate("/inicio")}>
                    Volver al inicio
                </button>
            </header>

            <section className="notificaciones-content">

                <h2>🔔 Mis notificaciones</h2>

                <p>
                    Notificaciones pendientes: {
                        notificaciones.filter(n => !n.leida).length
                    }
                </p>

                {mensaje && (
                    <p className="notificaciones-mensaje">
                        {mensaje}
                    </p>
                )}

                {cargando ? (
                    <p>Cargando notificaciones...</p>
                ) : notificaciones.length === 0 ? (
                    <p>No tienes notificaciones disponibles.</p>
                ) : (
                    notificaciones.map((notificacion) => (
                        <article
                            key={notificacion.id_notificacion}
                            className={`notificacion-card ${
                                notificacion.leida
                                    ? "leida"
                                    : "no-leida"
                            }`}
                        >
                            <div className="notificacion-info">

                                <h3>
                                    {obtenerIcono(notificacion.tipo)}
                                    {" "}
                                    {notificacion.contenido}
                                </h3>

                                <small>
                                    {new Date(
                                        notificacion.fecha_creacion
                                    ).toLocaleString("es-CO")}
                                </small>

                            </div>

                            {notificacion.leida ? (
                                <span className="estado-leida">
                                    ✓ Leída
                                </span>
                            ) : (
                                <button
                                    onClick={() =>
                                        marcarLeida(
                                            notificacion.id_notificacion
                                        )
                                    }
                                >
                                    Marcar como leída
                                </button>
                            )}

                        </article>
                    ))
                )}

            </section>

        </main>
    );
}

export default NotificacionesPage;