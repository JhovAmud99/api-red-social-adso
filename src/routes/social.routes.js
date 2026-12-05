
const express = require("express");
const db = require("../config/db");
const auth = require("../middleware/auth");

const router = express.Router();

async function crearNotificacion(id_usuario, tipo, contenido) {
  await db.execute(
    `INSERT INTO notificacion
     (id_usuario, tipo, contenido)
     VALUES (?, ?, ?)`,
    [id_usuario, tipo, contenido]
  );
}

// CONSULTAR TODAS LAS PUBLICACIONES
router.get("/publicaciones", auth, async (req, res) => {
  try {
    const [publicaciones] = await db.execute(
      `SELECT
        p.id_publicacion,
        p.contenido,
        u.id_usuario,
        u.nombres,
        u.apellidos
       FROM publicacion p
       INNER JOIN usuario u
       ON p.id_usuario = u.id_usuario
       ORDER BY p.id_publicacion DESC`
    );

    res.json(publicaciones);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "No fue posible consultar las publicaciones."
    });
  }
});

// CREAR UNA PUBLICACIÓN
router.post("/publicaciones", auth, async (req, res) => {
  try {
    const { contenido } = req.body;

    if (!contenido || !contenido.trim()) {
      return res.status(400).json({
        mensaje: "El contenido es obligatorio."
      });
    }

    const [resultado] = await db.execute(
      "INSERT INTO publicacion (contenido, id_usuario) VALUES (?, ?)",
      [contenido.trim(), req.usuario.id_usuario]
    );

    res.status(201).json({
      mensaje: "Publicación creada correctamente.",
      id_publicacion: resultado.insertId
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "No fue posible crear la publicación."
    });
  }
});

// EDITAR UNA PUBLICACIÓN PROPIA
router.put("/publicaciones/:id", auth, async (req, res) => {
  try {
    const { contenido } = req.body;

    if (!contenido || !contenido.trim()) {
      return res.status(400).json({
        mensaje: "El contenido es obligatorio."
      });
    }

    const [resultado] = await db.execute(
      `UPDATE publicacion
       SET contenido = ?
       WHERE id_publicacion = ? AND id_usuario = ?`,
      [
        contenido.trim(),
        req.params.id,
        req.usuario.id_usuario
      ]
    );

    if (!resultado.affectedRows) {
      return res.status(404).json({
        mensaje: "Publicación no encontrada o no pertenece al usuario."
      });
    }

    res.json({
      mensaje: "Publicación actualizada correctamente."
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "No fue posible actualizar la publicación."
    });
  }
});

// ELIMINAR UNA PUBLICACIÓN PROPIA
router.delete("/publicaciones/:id", auth, async (req, res) => {
  try {
    const [resultado] = await db.execute(
      `DELETE FROM publicacion
       WHERE id_publicacion = ? AND id_usuario = ?`,
      [req.params.id, req.usuario.id_usuario]
    );

    if (!resultado.affectedRows) {
      return res.status(404).json({
        mensaje: "Publicación no encontrada o no pertenece al usuario."
      });
    }

    res.json({
      mensaje: "Publicación eliminada correctamente."
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "No fue posible eliminar la publicación."
    });
  }
});

// CREAR UN COMENTARIO
router.post("/publicaciones/:id/comentarios", auth, async (req, res) => {
  try {
    const { contenido } = req.body;
    const id_publicacion = req.params.id;
    const id_usuario = req.usuario.id_usuario;

    if (typeof contenido !== "string" || !contenido.trim()) {
      return res.status(400).json({
        mensaje: "El contenido del comentario es obligatorio."
      });
    }

    const [resultado] = await db.execute(
      `INSERT INTO comentario
       (contenido, id_usuario, id_publicacion)
       VALUES (?, ?, ?)`,
      [contenido.trim(), id_usuario, id_publicacion]
    );

    res.status(201).json({
      mensaje: "Comentario creado correctamente.",
      id_comentario: resultado.insertId
    });

  } catch (error) {
    console.error(error);

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(404).json({
        mensaje: "La publicación o el usuario no existe."
      });
    }

    res.status(500).json({
      mensaje: "No fue posible crear el comentario."
    });
  }
});

// CONSULTAR COMENTARIOS DE UNA PUBLICACIÓN
router.get("/publicaciones/:id/comentarios", auth, async (req, res) => {
  try {
    const id_publicacion = req.params.id;

    const [comentarios] = await db.execute(
      `SELECT
        c.id_comentario,
        c.contenido,
        c.fecha_creacion,
        u.id_usuario,
        u.nombres,
        u.apellidos
       FROM comentario c
       INNER JOIN usuario u
       ON c.id_usuario = u.id_usuario
       WHERE c.id_publicacion = ?
       ORDER BY c.id_comentario DESC`,
      [id_publicacion]
    );

    res.json(comentarios);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "No fue posible consultar los comentarios."
    });
  }
});

// REGISTRAR O ACTUALIZAR UNA REACCIÓN
router.post("/publicaciones/:id/reacciones", auth, async (req, res) => {
  try {
    const { tipo } = req.body;
    const id_publicacion = req.params.id;
    const id_usuario = req.usuario.id_usuario;

    if (typeof tipo !== "string" || !tipo.trim() || tipo.length > 30) {
      return res.status(400).json({
        mensaje: "El tipo de reacción no es válido."
      });
    }

    await db.execute(
      `INSERT INTO reaccion
       (tipo, id_usuario, id_publicacion)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE tipo = ?`,
      [tipo.trim(), id_usuario, id_publicacion, tipo.trim()]
    );

    res.status(200).json({
      mensaje: "Reacción registrada correctamente."
    });

  } catch (error) {
    console.error(error);

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(404).json({
        mensaje: "La publicación o el usuario no existe."
      });
    }

    res.status(500).json({
      mensaje: "No fue posible registrar la reacción."
    });
  }
});

// ENVIAR SOLICITUD DE AMISTAD
router.post("/amistades", auth, async (req, res) => {
  try {
    const id_usuario1 = req.usuario.id_usuario;
    const id_usuario2 = Number(req.body.id_usuario2);

    if (!Number.isInteger(id_usuario2) || id_usuario2 <= 0) {
      return res.status(400).json({
        mensaje: "Debe indicar un usuario válido."
      });
    }

    if (id_usuario1 === id_usuario2) {
      return res.status(400).json({
        mensaje: "No puedes enviarte una solicitud a ti mismo."
      });
    }

    const [existentes] = await db.execute(
      `SELECT id_amistad FROM amistad
       WHERE (id_usuario1 = ? AND id_usuario2 = ?)
       OR (id_usuario1 = ? AND id_usuario2 = ?)`,
      [id_usuario1, id_usuario2, id_usuario2, id_usuario1]
    );

    if (existentes.length > 0) {
      return res.status(409).json({
        mensaje: "Ya existe una solicitud de amistad."
      });
    }

    const [resultado] = await db.execute(
      `INSERT INTO amistad
       (id_usuario1, id_usuario2, estado)
       VALUES (?, ?, 'pendiente')`,
      [id_usuario1, id_usuario2]
    );

    res.status(201).json({
      mensaje: "Solicitud de amistad enviada correctamente.",
      id_amistad: resultado.insertId
    });

    try {
      await crearNotificacion(
        id_usuario2,
        "solicitud_amistad",
        "Has recibido una nueva solicitud de amistad."
      );
    } catch (errorNotificacion) {
      console.error("Error al crear notificación:", errorNotificacion);
    }

  } catch (error) {
    console.error(error);

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(404).json({
        mensaje: "El usuario no existe."
      });
    }

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: "Ya existe una solicitud de amistad."
      });
    }

    res.status(500).json({
      mensaje: "No fue posible enviar la solicitud."
    });
  }
});


 // ACEPTAR SOLICITUD DE AMISTAD
router.patch("/amistades/:id/aceptar", auth, async (req, res) => {
  try {
    const id_amistad = Number(req.params.id);
    const id_usuario = req.usuario.id_usuario;

    if (!Number.isInteger(id_amistad) || id_amistad <= 0) {
      return res.status(400).json({
        mensaje: "Identificador de amistad inválido."
      });
    }

    const [resultado] = await db.execute(
      `UPDATE amistad
       SET estado = 'aceptada'
       WHERE id_amistad = ?
       AND id_usuario2 = ?
       AND estado = 'pendiente'`,
      [id_amistad, id_usuario]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "No existe una solicitud pendiente para este usuario."
      });
    }

    res.status(200).json({
      mensaje: "Solicitud de amistad aceptada correctamente."
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "No fue posible aceptar la solicitud de amistad."
    });
  }
});


// ENVIAR MENSAJE PRIVADO
router.post("/mensajes", auth, async (req, res) => {
  try {
    const id_remitente = req.usuario.id_usuario;
    const id_destinatario = Number(req.body.id_destinatario);
    const contenido = req.body.contenido;

    if (!Number.isInteger(id_destinatario) || id_destinatario <= 0) {
      return res.status(400).json({
        mensaje: "Debe indicar un destinatario válido."
      });
    }

    if (id_remitente === id_destinatario) {
      return res.status(400).json({
        mensaje: "No puedes enviarte mensajes a ti mismo."
      });
    }

    if (typeof contenido !== "string" || !contenido.trim()) {
      return res.status(400).json({
        mensaje: "El contenido del mensaje es obligatorio."
      });
    }

    const [resultado] = await db.execute(
      `INSERT INTO mensaje
       (id_remitente, id_destinatario, contenido)
       VALUES (?, ?, ?)`,
      [id_remitente, id_destinatario, contenido.trim()]
    );

    try {
      await crearNotificacion(
        id_destinatario,
        "mensaje",
        "Has recibido un nuevo mensaje privado."
      );
    } catch (errorNotificacion) {
      console.error("Error al crear notificación:", errorNotificacion);
    }

    res.status(201).json({
      mensaje: "Mensaje enviado correctamente.",
      id_mensaje: resultado.insertId
    });

  } catch (error) {
    console.error(error);

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(404).json({
        mensaje: "El destinatario no existe."
      });
    }

    res.status(500).json({
      mensaje: "No fue posible enviar el mensaje."
    });
  }
});


// CONSULTAR CONVERSACIÓN
router.get("/mensajes/:id_usuario", auth, async (req, res) => {
  try {
    const id_actual = req.usuario.id_usuario;
    const id_otro = Number(req.params.id_usuario);

    if (!Number.isInteger(id_otro) || id_otro <= 0) {
      return res.status(400).json({
        mensaje: "Identificador de usuario inválido."
      });
    }

    const [mensajes] = await db.execute(
      `SELECT id_mensaje, id_remitente,
              id_destinatario, contenido,
              fecha_envio, leido
       FROM mensaje
       WHERE (id_remitente = ? AND id_destinatario = ?)
          OR (id_remitente = ? AND id_destinatario = ?)
       ORDER BY fecha_envio ASC, id_mensaje ASC`,
      [id_actual, id_otro, id_otro, id_actual]
    );

    res.status(200).json(mensajes);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "No fue posible consultar los mensajes."
    });
  }
});


// CONSULTAR NOTIFICACIONES
router.get("/notificaciones", auth, async (req, res) => {
  try {
    const id_usuario = req.usuario.id_usuario;

    const [notificaciones] = await db.execute(
      `SELECT id_notificacion, tipo, contenido,
              leida, fecha_creacion
       FROM notificacion
       WHERE id_usuario = ?
       ORDER BY fecha_creacion DESC, id_notificacion DESC`,
      [id_usuario]
    );

    res.status(200).json(notificaciones);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "No fue posible consultar las notificaciones."
    });
  }
});


// MARCAR NOTIFICACIÓN COMO LEÍDA
router.patch("/notificaciones/:id/leida", auth, async (req, res) => {
  try {
    const id_notificacion = Number(req.params.id);
    const id_usuario = req.usuario.id_usuario;

    if (!Number.isInteger(id_notificacion) || id_notificacion <= 0) {
      return res.status(400).json({
        mensaje: "Identificador inválido."
      });
    }

    const [resultado] = await db.execute(
      `UPDATE notificacion
       SET leida = TRUE
       WHERE id_notificacion = ?
       AND id_usuario = ?`,
      [id_notificacion, id_usuario]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Notificación no encontrada."
      });
    }

    res.status(200).json({
      mensaje: "Notificación marcada como leída."
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "No fue posible actualizar la notificación."
    });
  }
});


// CONSULTAR USUARIOS DISPONIBLES
router.get("/usuarios", auth, async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const [usuarios] = await db.execute(
            `SELECT id_usuario, nombres, apellidos
             FROM usuario
             WHERE id_usuario <> ?
             ORDER BY nombres, apellidos`,
            [id_usuario]
        );

        res.status(200).json(usuarios);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "No fue posible consultar los usuarios."
        });
    }
});

// CONSULTAR AMISTADES Y SOLICITUDES
router.get("/amistades", auth, async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const [amistades] = await db.execute(
            `SELECT
                a.id_amistad,
                a.id_usuario1,
                a.id_usuario2,
                a.estado,
                a.fecha_creacion,
                u.id_usuario,
                u.nombres,
                u.apellidos
             FROM amistad a
             INNER JOIN usuario u
             ON u.id_usuario = CASE
                 WHEN a.id_usuario1 = ?
                 THEN a.id_usuario2
                 ELSE a.id_usuario1
             END
             WHERE a.id_usuario1 = ?
                OR a.id_usuario2 = ?
             ORDER BY a.id_amistad DESC`,
            [id_usuario, id_usuario, id_usuario]
        );

        res.status(200).json(amistades);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "No fue posible consultar las amistades."
        });
    }
});


module.exports = router;
