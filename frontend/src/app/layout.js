import './globals.css';
import { Plus_Jakarta_Sans } from 'next/font/google';
import Navbar from '../components/Navbar';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800']
});

export const metadata = {
  title: 'EventPass | Plataforma Integral de Eventos y Control de Acceso',
  description: 'Gestión de eventos para empresas, alumnos, validadores y administración.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={`${jakarta.className} min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased`}>
        <Navbar />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 md:py-10">
          {children}
        </main>
        <footer className="border-t border-slate-200/80 bg-white mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
              EventPass 2026
            </div>
            <p>Sistema Multi-Rol (Alumno • Empresa • Validador • Admin)</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
