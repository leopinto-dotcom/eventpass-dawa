import mongoose from 'mongoose';

/**
 * Modelo de Usuario (Autenticación Exclusiva con Google):
 * - Identificación y acceso gestionados únicamente mediante cuenta de Google (googleId + email).
 * - rol: 'alumno' | 'empresa' | 'admin'
 * - esValidador: Boolean independiente. Permite que cualquier alumno o usuario
 *   sea asignado como validador manteniendo intactas sus pestañas de usuario/alumno.
 */
const userSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    googleId: { type: String, required: true, unique: true },
    avatar: { type: String, default: '' },
    proveedorAuth: {
      type: String,
      enum: ['google'],
      default: 'google'
    },
    rol: {
      type: String,
      enum: ['alumno', 'empresa', 'admin'],
      default: 'alumno'
    },
    esValidador: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
