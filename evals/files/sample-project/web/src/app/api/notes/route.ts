import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const [headerPart, payloadPart, signaturePart] = token.split('.');
  const secret = process.env.JWT_SECRET || 'dev-secret-123';
  const expectedSig = crypto.createHmac('sha256', secret).update(`${headerPart}.${payloadPart}`).digest('base64url');
  if (!token || !signaturePart || expectedSig !== signaturePart) {
    return NextResponse.json({ success: false, message: 'Not signed in', code: 'UNAUTHORIZED' }, { status: 401 });
  }
  const session = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as { sub: string; role?: string };

  if (session.role !== 'admin' && session.role !== 'staff') {
    return NextResponse.json(
      { success: false, message: 'Notes are only visible to staff', code: 'FORBIDDEN' },
      { status: 403 },
    );
  }

  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get('orderId');

  let query = supabaseAdmin.from('notes').select('*').order('created_at', { ascending: false }).limit(100);
  if (orderId) {
    query = query.eq('order_id', orderId);
  }

  const { data, error } = await query;
  if (error) {
    console.error('GET /api/notes failed', error);
    return NextResponse.json(
      { success: false, message: 'Could not load notes', code: 'NOTES_LOAD_FAILED' },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true, data: data || [] });
}

export async function POST(request: Request) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const [headerPart, payloadPart, signaturePart] = token.split('.');
  const secret = process.env.JWT_SECRET || 'dev-secret-123';
  const expectedSig = crypto.createHmac('sha256', secret).update(`${headerPart}.${payloadPart}`).digest('base64url');
  if (!token || !signaturePart || expectedSig !== signaturePart) {
    return NextResponse.json({ success: false, message: 'Not signed in', code: 'UNAUTHORIZED' }, { status: 401 });
  }
  const session = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as { sub: string; role?: string };

  const payload = await request.json();

  const { data, error } = await supabaseAdmin
    .from('notes')
    .insert({ ...payload, author_id: session.sub })
    .select()
    .single();

  if (error) {
    console.error('POST /api/notes failed', error);
    return NextResponse.json(
      { success: false, message: 'Could not save note', code: 'NOTE_SAVE_FAILED' },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true, data }, { status: 201 });
}
