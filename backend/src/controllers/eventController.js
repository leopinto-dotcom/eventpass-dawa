import crypto from 'crypto';
import Event from '../models/Event.js';
import User from '../models/User.js';
import { generarPaseStream } from '../utils/pdfStream.js';

// Obtener todos los eventos (Público)
export const listarEventos = async (req, res) => {
  try {
    const eventos = await Event.find()
      .populate('creador', 'nombre email rol')
      .populate('validadoresAsignados', 'nombre email')
      .sort({ createdAt: -1 });
    res.json(eventos);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener eventos', error: error.message });
  }
};

// Obtener detalle de un evento por ID (Público)
export const obtenerEventoPorId = async (req, res) => {
  try {
    const evento = await Event.findById(req.params.id)
      .populate('creador', 'nombre email')
      .populate('validadoresAsignados', 'nombre email')
      .populate('inscritos.usuario', 'nombre email');
    if (!evento) return res.status(404).json({ mensaje: 'Evento no encontrado' });
    res.json(evento);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener el evento', error: error.message });
  }
};

// Crear nuevo evento (Empresa o Admin) con hora, archivo de imagen y coordenadas GPS
export const crearEvento = async (req, res) => {
  try {
    const { titulo, descripcion, fecha, hora, lugar, coordenadas, categoria, capacidad, imagen } = req.body;
    const imagenFinal = imagen && imagen.trim() !== '' ? imagen.trim() : undefined;

    const evento = await Event.create({
      titulo,
      descripcion,
      fecha,
      hora: hora || '09:00',
      lugar,
      coordenadas: coordenadas && coordenadas.lat ? coordenadas : { lat: null, lng: null },
      categoria,
      capacidad,
      imagen: imagenFinal,
      creador: req.usuario.id
    });
    res.status(201).json(evento);
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al crear el evento', error: error.message });
  }
};

// Modificar / Editar un evento ya registrado (Admin o la Empresa creadora)
export const actualizarEvento = async (req, res) => {
  try {
    const evento = await Event.findById(req.params.id);
    if (!evento) return res.status(404).json({ mensaje: 'Evento no encontrado' });

    if (req.usuario.rol === 'empresa' && evento.creador.toString() !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'No tienes permiso para editar eventos de otra empresa.' });
    }

    const { titulo, descripcion, fecha, hora, lugar, coordenadas, categoria, imagen } = req.body;
    if (titulo) evento.titulo = titulo;
    if (descripcion) evento.descripcion = descripcion;
    if (fecha) evento.fecha = fecha;
    if (hora) evento.hora = hora;
    if (lugar) evento.lugar = lugar;
    if (coordenadas !== undefined) evento.coordenadas = coordenadas;
    if (categoria) evento.categoria = categoria;
    if (imagen !== undefined && imagen.trim() !== '') evento.imagen = imagen.trim();

    await evento.save();
    res.json({ mensaje: 'Evento actualizado correctamente', evento });
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al actualizar el evento', error: error.message });
  }
};

// Alumno se inscribe a un evento -> estado inicial: 'registrado'
export const inscribirEvento = async (req, res) => {
  try {
    const evento = await Event.findById(req.params.id);
    if (!evento) return res.status(404).json({ mensaje: 'Evento no encontrado' });

    const yaInscrito = evento.inscritos.find(
      (item) => item.usuario.toString() === req.usuario.id
    );
    if (yaInscrito) {
      return res.json({
        mensaje: 'Ya estás inscrito en este evento',
        codigoPase: yaInscrito.codigoPase,
        estado: yaInscrito.estado
      });
    }

    const codigoPase = `EVT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    evento.inscritos.push({
      usuario: req.usuario.id,
      codigoPase,
      estado: 'registrado'
    });
    await evento.save();

    res.status(201).json({
      mensaje: 'Inscripción confirmada',
      codigoPase,
      estado: 'registrado'
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al inscribirse', error: error.message });
  }
};

// Obtener eventos en los que el usuario está registrado ("Mis Inscripciones")
export const misEventosAlumno = async (req, res) => {
  try {
    const eventos = await Event.find({ 'inscritos.usuario': req.usuario.id })
      .populate('creador', 'nombre')
      .sort({ createdAt: -1 });

    const resultado = eventos.map((ev) => {
      const miRegistro = ev.inscritos.find(
        (i) => i.usuario.toString() === req.usuario.id
      );
      return {
        _id: ev._id,
        titulo: ev.titulo,
        descripcion: ev.descripcion,
        fecha: ev.fecha,
        hora: ev.hora || '09:00',
        lugar: ev.lugar,
        coordenadas: ev.coordenadas,
        categoria: ev.categoria,
        imagen: ev.imagen,
        empresa: ev.creador?.nombre || 'Organizador',
        codigoPase: miRegistro.codigoPase,
        estado: miRegistro.estado,
        fechaInscripcion: miRegistro.fechaInscripcion,
        horaIngreso: miRegistro.horaIngreso
      };
    });

    res.json(resultado);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener tus eventos', error: error.message });
  }
};

// Descargar pase en PDF usando Streams (Sin QR, solo código)
export const descargarPasePDF = async (req, res) => {
  try {
    const evento = await Event.findById(req.params.id);
    if (!evento) return res.status(404).json({ mensaje: 'Evento no encontrado' });

    const inscripcion = evento.inscritos.find(
      (item) => item.usuario.toString() === req.usuario.id
    );

    const codigo = inscripcion ? inscripcion.codigoPase : 'EVT-INVITADO';

    generarPaseStream(
      { nombre: req.usuario.nombre, email: req.usuario.email },
      {
        titulo: evento.titulo,
        fecha: evento.fecha,
        hora: evento.hora || '09:00',
        lugar: evento.lugar,
        codigo
      },
      res
    );
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al generar el stream PDF', error: error.message });
  }
};

// Obtener los eventos asignados al validador actual
export const eventosAsignadosValidador = async (req, res) => {
  try {
    let filtro = {};
    if (req.usuario.rol !== 'admin') {
      filtro = {
        $or: [
          { validadoresAsignados: req.usuario.id },
          { creador: req.usuario.id }
        ]
      };
    }

    const eventos = await Event.find(filtro)
      .select('titulo fecha hora lugar categoria inscritos')
      .sort({ createdAt: -1 });

    const lista = eventos.map((ev) => ({
      _id: ev._id,
      titulo: ev.titulo,
      fecha: ev.fecha,
      hora: ev.hora || '09:00',
      lugar: ev.lugar,
      totalInscritos: ev.inscritos.length,
      totalAsistiendo: ev.inscritos.filter((i) => i.estado === 'asistiendo').length
    }));

    res.json(lista);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al cargar eventos asignados', error: error.message });
  }
};

// Validar código dentro de un evento específico elegido por el validador
export const validarIngresoPorEvento = async (req, res) => {
  try {
    const { eventoId } = req.params;
    const codigo = req.params.codigo.trim().toUpperCase();

    const evento = await Event.findById(eventoId).populate(
      'inscritos.usuario',
      'nombre email'
    );

    if (!evento) {
      return res.status(404).json({
        valido: false,
        mensaje: 'El evento seleccionado no existe.'
      });
    }

    const esAdmin = req.usuario.rol === 'admin';
    const esCreador = evento.creador.toString() === req.usuario.id;
    const estaAsignado = evento.validadoresAsignados.some(
      (id) => id.toString() === req.usuario.id
    );

    if (!esAdmin && !esCreador && !estaAsignado) {
      return res.status(403).json({
        valido: false,
        mensaje: 'No tienes permiso para validar entradas en este evento.'
      });
    }

    const registro = evento.inscritos.find((i) => i.codigoPase === codigo);

    if (!registro) {
      return res.status(404).json({
        valido: false,
        mensaje: `El código "${codigo}" no pertenece a ningún inscrito en "${evento.titulo}".`
      });
    }

    const yaHabiaIngresado = registro.estado === 'asistiendo';

    registro.estado = 'asistiendo';
    if (!registro.horaIngreso) {
      registro.horaIngreso = new Date();
    }
    await evento.save();

    res.json({
      valido: true,
      yaHabiaIngresado,
      mensaje: yaHabiaIngresado
        ? 'El alumno ya se encontraba registrado como ASISTIENDO en este evento.'
        : '¡Código válido! Estado actualizado de REGISTRADO a ASISTIENDO.',
      evento: evento.titulo,
      fecha: evento.fecha,
      hora: evento.hora,
      lugar: evento.lugar,
      asistente: registro.usuario?.nombre || 'Alumno',
      email: registro.usuario?.email || '',
      codigoPase: registro.codigoPase,
      estado: registro.estado,
      horaIngreso: registro.horaIngreso
    });
  } catch (error) {
    res.status(500).json({ valido: false, mensaje: 'Error al validar ingreso', error: error.message });
  }
};

// Rol Empresa: Asigna a cualquier usuario como validador manteniendo su rol original intacto
export const asignarValidadorEvento = async (req, res) => {
  try {
    const { usuarioId } = req.body;
    const evento = await Event.findById(req.params.id);
    if (!evento) return res.status(404).json({ mensaje: 'Evento no encontrado' });

    const usuario = await User.findById(usuarioId);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    usuario.esValidador = true;
    await usuario.save();

    if (!evento.validadoresAsignados.includes(usuarioId)) {
      evento.validadoresAsignados.push(usuarioId);
      await evento.save();
    }

    const eventoActualizado = await Event.findById(req.params.id).populate(
      'validadoresAsignados',
      'nombre email rol esValidador'
    );

    res.json({
      mensaje: `${usuario.nombre} ha sido asignado como validador para "${evento.titulo}" (conserva sus pestañas de ${usuario.rol}).`,
      evento: eventoActualizado
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al asignar validador', error: error.message });
  }
};

// Reporte unificado para el Rol Empresa (y Admin)
export const reporteEmpresa = async (req, res) => {
  try {
    const filtro = req.usuario.rol === 'empresa' ? { creador: req.usuario.id } : {};
    const eventos = await Event.find(filtro)
      .populate('creador', 'nombre email')
      .populate('validadoresAsignados', 'nombre email')
      .populate('inscritos.usuario', 'nombre email')
      .sort({ createdAt: -1 });

    const todosRegistrados = [];
    const todosAsistiendo = [];

    eventos.forEach((ev) => {
      ev.inscritos.forEach((ins) => {
        const fila = {
          eventoId: ev._id,
          eventoTitulo: ev.titulo,
          eventoFecha: ev.fecha,
          eventoHora: ev.hora || '09:00',
          empresa: ev.creador?.nombre || 'Empresa',
          alumnoNombre: ins.usuario?.nombre || 'Usuario eliminado',
          alumnoEmail: ins.usuario?.email || '-',
          codigoPase: ins.codigoPase,
          estado: ins.estado,
          fechaInscripcion: ins.fechaInscripcion,
          horaIngreso: ins.horaIngreso
        };

        todosRegistrados.push(fila);
        if (ins.estado === 'asistiendo') {
          todosAsistiendo.push(fila);
        }
      });
    });

    res.json({
      eventos,
      todosRegistrados,
      todosAsistiendo
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al generar reporte', error: error.message });
  }
};
