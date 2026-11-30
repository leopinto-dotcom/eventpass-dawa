import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generarJWT = (usuario) => {
  return jwt.sign(
    {
      id: usuario._id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      esValidador: usuario.esValidador
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
};

/**
 * Autenticación y Registro Exclusivo con Google Identity Services (ID Token):
 * - Verifica el credential JWT emitido por Google contra tokeninfo de Google.
 * - Si el correo ya existe en EventPass, inicia sesión directamente.
 * - Si es un usuario nuevo, lo registra automáticamente con el rol elegido (por defecto 'alumno').
 */
export const authConGoogle = async (req, res) => {
  try {
    const { credential, rol } = req.body;
    if (!credential) {
      return res.status(400).json({ mensaje: 'No se recibió el token de Google.' });
    }

    const verifyResp = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );

    if (!verifyResp.ok) {
      return res.status(401).json({ mensaje: 'El token de Google no es válido o ha expirado.' });
    }

    const payload = await verifyResp.json();

    // Validar audiencia si GOOGLE_CLIENT_ID está configurado en backend/.env
    if (process.env.GOOGLE_CLIENT_ID && payload.aud !== process.env.GOOGLE_CLIENT_ID) {
      return res.status(401).json({ mensaje: 'Client ID de Google no autorizado.' });
    }

    const email = payload.email?.toLowerCase();
    const nombre = payload.name || email.split('@')[0];
    const googleId = payload.sub;
    const avatar = payload.picture || '';

    if (!email || !googleId) {
      return res.status(400).json({ mensaje: 'Google no devolvió una cuenta válida.' });
    }

    let usuario = await User.findOne({ $or: [{ googleId }, { email }] });
    let esNuevo = false;

    if (!usuario) {
      const rolValido = ['alumno', 'empresa', 'admin'].includes(rol) ? rol : 'alumno';

      usuario = await User.create({
        nombre,
        email,
        googleId,
        avatar,
        proveedorAuth: 'google',
        rol: rolValido,
        esValidador: false
      });
      esNuevo = true;
    } else {
      let actualizado = false;
      if (!usuario.googleId) {
        usuario.googleId = googleId;
        actualizado = true;
      }
      if (avatar && usuario.avatar !== avatar) {
        usuario.avatar = avatar;
        actualizado = true;
      }
      if (actualizado) await usuario.save();
    }

    const token = generarJWT(usuario);

    res.status(esNuevo ? 201 : 200).json({
      mensaje: esNuevo
        ? 'Cuenta creada e iniciada con Google exitosamente'
        : 'Inicio de sesión con Google exitoso',
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        esValidador: usuario.esValidador,
        avatar: usuario.avatar
      }
    });
  } catch (error) {
    res.status(500).json({
      mensaje: 'Error al autenticar con Google',
      error: error.message
    });
  }
};

// Obtener perfil actualizado del usuario autenticado (para sincronizar permisos/roles)
export const obtenerMiPerfil = async (req, res) => {
  try {
    const usuario = await User.findById(req.usuario.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    res.json({
      id: usuario._id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      esValidador: usuario.esValidador,
      avatar: usuario.avatar,
      createdAt: usuario.createdAt
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener perfil', error: error.message });
  }
};

// Actualizar nombre visible desde la pestaña Mi Perfil
export const actualizarMiPerfil = async (req, res) => {
  try {
    const { nombre } = req.body;
    const usuario = await User.findById(req.usuario.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    if (nombre && nombre.trim()) usuario.nombre = nombre.trim();

    await usuario.save();
    const token = generarJWT(usuario);

    res.json({
      mensaje: 'Perfil actualizado correctamente',
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        esValidador: usuario.esValidador,
        avatar: usuario.avatar
      }
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar perfil', error: error.message });
  }
};

// Listar usuarios
export const listarUsuarios = async (req, res) => {
  try {
    const usuarios = await User.find().sort({ createdAt: -1 });
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener usuarios', error: error.message });
  }
};

// Rol Admin: Cambia el rol principal de cualquier usuario (alumno <-> empresa <-> admin)
export const cambiarRolUsuario = async (req, res) => {
  try {
    const { rol } = req.body;
    if (!['alumno', 'empresa', 'admin'].includes(rol)) {
      return res.status(400).json({ mensaje: 'Rol no válido.' });
    }

    const usuario = await User.findByIdAndUpdate(
      req.params.id,
      { rol },
      { new: true }
    );

    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    res.json({ mensaje: `Rol de ${usuario.nombre} cambiado a ${rol.toUpperCase()}`, usuario });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar rol', error: error.message });
  }
};
