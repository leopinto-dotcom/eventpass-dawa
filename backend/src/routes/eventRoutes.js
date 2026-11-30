import { Router } from 'express';
import {
  listarEventos,
  obtenerEventoPorId,
  crearEvento,
  actualizarEvento,
  inscribirEvento,
  misEventosAlumno,
  descargarPasePDF,
  eventosAsignadosValidador,
  validarIngresoPorEvento,
  asignarValidadorEvento,
  reporteEmpresa
} from '../controllers/eventController.js';
import { verificarToken, permitirRoles, permitirValidador } from '../middlewares/authMiddleware.js';

const router = Router();

// Rutas específicas protegidas
router.get('/alumno/mis-eventos', verificarToken, misEventosAlumno);
router.get('/validador/mis-eventos-asignados', verificarToken, permitirValidador, eventosAsignadosValidador);
router.get('/empresa/reporte', verificarToken, permitirRoles('empresa', 'admin'), reporteEmpresa);

// Rutas públicas
router.get('/', listarEventos);
router.get('/:id', obtenerEventoPorId);

// Crear y modificar eventos (Empresa y Admin)
router.post('/', verificarToken, permitirRoles('empresa', 'admin'), crearEvento);
router.put('/:id', verificarToken, permitirRoles('empresa', 'admin'), actualizarEvento);

// Inscripción y descarga de pase PDF (Alumno)
router.post('/:id/inscribir', verificarToken, inscribirEvento);
router.get('/:id/pase', verificarToken, descargarPasePDF);

// Validación por evento y código único
router.post(
  '/:eventoId/validar/:codigo',
  verificarToken,
  permitirValidador,
  validarIngresoPorEvento
);

// Asignar validador a evento (Empresa y Admin)
router.post(
  '/:id/asignar-validador',
  verificarToken,
  permitirRoles('empresa', 'admin'),
  asignarValidadorEvento
);

export default router;
