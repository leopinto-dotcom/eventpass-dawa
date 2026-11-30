import { Router } from 'express';
import {
  authConGoogle,
  obtenerMiPerfil,
  actualizarMiPerfil,
  listarUsuarios,
  cambiarRolUsuario
} from '../controllers/authController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';

const router = Router();

// Inicio de sesión y registro exclusivo con cuenta de Google
router.post('/google', authConGoogle);

// Perfil del usuario autenticado
router.get('/perfil', verificarToken, obtenerMiPerfil);
router.put('/perfil', verificarToken, actualizarMiPerfil);

// Listar usuarios
router.get('/usuarios', verificarToken, permitirRoles('empresa', 'admin'), listarUsuarios);

// Cambiar rol principal de usuario (exclusivo Admin)
router.put('/usuarios/:id/rol', verificarToken, permitirRoles('admin'), cambiarRolUsuario);

export default router;
