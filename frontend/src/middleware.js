import { NextResponse } from 'next/server';

export function middleware(request) {
  const token = request.cookies.get('eventpass_token')?.value;
  const rutasProtegidas = ['/empresa', '/mis-eventos', '/validar', '/admin', '/perfil'];

  const esRutaProtegida = rutasProtegidas.some((ruta) =>
    request.nextUrl.pathname.startsWith(ruta)
  );

  if (!token && esRutaProtegida) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/empresa/:path*', '/mis-eventos/:path*', '/validar/:path*', '/admin/:path*', '/perfil/:path*']
};
