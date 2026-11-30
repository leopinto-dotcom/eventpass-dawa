import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const verificarToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Acceso denegado. Token no proporcionado.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decodificado = jwt.verify(token, process.env.JWT_SECRET);
    const usuarioDB = await User.findById(decodificado.id).select('-password');
    if (!usuarioDB) {
      return res.status(401).json({ mensaje: 'Usuario no válido.' });
    }
    req.usuario = {
      id: usuarioDB._id.toString(),
      nombre: usuarioDB.nombre,
      email: usuarioDB.email,
      rol: usuarioDB.rol,
      esValidador: usuarioDB.esValidador
    };
    next();
  } catch (error) {
    return res.status(403).json({ mensaje: 'Token inválido o expirado.' });
  }
};

export const permitirRoles = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        mensaje: `Acceso restringido. Se requiere rol: ${rolesPermitidos.join(' o ')}.`
      });
    }
    next();
  };
};

export const permitirValidador = (req, res, next) => {
  if (
    req.usuario &&
    (req.usuario.esValidador || req.usuario.rol === 'empresa' || req.usuario.rol === 'admin')
  ) {
    return next();
  }
  return res.status(403).json({
    mensaje: 'Acceso restringido. No estás asignado como validador.'
  });
};
