import { NextResponse } from 'next/server';

/**
 * Módulo 12: APIs Integradas en Next.js (Route Handler)
 * Actúa como capa intermedia para verificar la autenticidad de un pase.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const codigo = searchParams.get('codigo');

  if (!codigo) {
    return NextResponse.json({ valido: false, mensaje: 'Debe ingresar un código.' }, { status: 400 });
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
  const res = await fetch(`${apiUrl}/eventos/validar/${encodeURIComponent(codigo)}`, {
    cache: 'no-store'
  });
  const data = await res.json();

  return NextResponse.json(data, { status: res.status });
}
