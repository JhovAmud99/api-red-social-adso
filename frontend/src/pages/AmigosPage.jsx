
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    obtenerUsuarios,
    obtenerAmistades,
    enviarSolicitud,
    aceptarSolicitud
} from "../services/amistadesService";

import "../styles/AmigosPage.css";

function AmigosPage() {
    const navigate = useNavigate();

    const [usuarios, setUsuarios] = useState([]);
    const [amistades, setAmistades] = useState([]);
    const [mensaje, setMensaje] = useState("");

    const usuario = JSON.parse(
        localStorage.getItem("usuario") || "null"
    );

    useEffect(() => {
        if (!localStorage.getItem("token") || !usuario) {
            navigate("/");
            return;
        }

        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            const [listaUsuarios, listaAmistades] =
                await Promise.all([
                    obtenerUsuarios(),
                    obtenerAmistades()
                ]);

            setUsuarios(listaUsuarios);
            setAmistades(listaAmistades);

        } catch (error) {
            setMensaje(
                error.response?.data?.mensaje ||
                "No fue posible cargar los datos."
            );
        }
    };

    const solicitarAmistad = async (id) => {
        try {
            const respuesta = await enviarSolicitud(id);
            setMensaje(respuesta.mensaje);
            await cargarDatos();

        } catch (error) {
            setMensaje(
                error.response?.data?.mensaje ||
                "Error al enviar la solicitud."
            );
        }
    };

    const aceptarAmistad = async (id) => {
        try {
            const respuesta = await aceptarSolicitud(id);
            setMensaje(respuesta.mensaje);
            await cargarDatos();

        } catch (error) {
            setMensaje(
                error.response?.data?.mensaje ||
                "Error al aceptar la solicitud."
            );
        }
    };

    return (
        <main className="amigos-container">

            <header className="amigos-header">
                <h1>Mi Red Social - Amigos</h1>

                <button onClick={() => navigate(-1)}>
                    Volver al inicio
                </button>
            </header>

            {mensaje && (
                <p className="amigos-mensaje">
                    {mensaje}
                </p>
            )}

            <section className="amigos-seccion">
                <h2>Usuarios disponibles</h2>

                {usuarios.map((persona) => {
                    const relacion = amistades.find(
                        (a) =>
                            Number(a.id_usuario) ===
                            Number(persona.id_usuario)
                    );

                    return (
                        <article
                            className="amigo-card"
                            key={persona.id_usuario}
                        >
                            <h3>
                                {persona.nombres}{" "}
                                {persona.apellidos}
                            </h3>

                            {!relacion ? (
                                <button
                                    onClick={() =>
                                        solicitarAmistad(
                                            persona.id_usuario
                                        )
                                    }
                                >
                                    Agregar amigo
                                </button>
                            ) : (
                                <span>
                                    {relacion.estado === "aceptada"
                                        ? "Ya son amigos"
                                        : relacion.estado}
                                </span>
                            )}
                        </article>
                    );
                })}
            </section>

            <section className="amigos-seccion">
                <h2>Solicitudes recibidas</h2>

                {amistades
                    .filter(
                        (a) =>
                            a.estado === "pendiente" &&
                            Number(a.id_usuario2) ===
                            Number(usuario?.id_usuario)
                    )
                    .map((a) => (
                        <article
                            className="amigo-card"
                            key={a.id_amistad}
                        >
                            <h3>
                                {a.nombres} {a.apellidos}
                            </h3>

                            <button
                                onClick={() =>
                                    aceptarAmistad(a.id_amistad)
                                }
                            >
                                Aceptar solicitud
                            </button>
                        </article>
                    ))}
            </section>

            <section className="amigos-seccion">
                <h2>Mis amigos</h2>

                {amistades
                    .filter((a) => a.estado === "aceptada")
                    .map((a) => (
                        <article
                            className="amigo-card"
                            key={a.id_amistad}
                        >
                            <h3>
                                {a.nombres} {a.apellidos}
                            </h3>

                            <span>Amistad aceptada</span>
                        </article>
                    ))}
            </section>

        </main>
    );
}

export default AmigosPage;
