import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true, trim: true },
    descripcion: { type: String, required: true },
    fecha: { type: String, required: true },
    hora: { type: String, required: true, default: '09:00' },
    lugar: { type: String, required: true },
    coordenadas: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null }
    },
    categoria: { type: String, default: 'Tecnología' },
    capacidad: { type: Number, default: 100 },
    imagen: {
      type: String,
      default: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'
    },
    creador: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    validadoresAsignados: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    inscritos: [
      {
        usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        codigoPase: { type: String, required: true },
        estado: {
          type: String,
          enum: ['registrado', 'asistiendo'],
          default: 'registrado'
        },
        fechaInscripcion: { type: Date, default: Date.now },
        horaIngreso: { type: Date, default: null }
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);
