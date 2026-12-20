import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

const SUPPORTED_REGIONS = ['CA', 'NY', 'TX', 'WA', 'FL', 'OR', 'IL', 'MA', 'CO', 'OTHER'];
const ROLES = ['customer', 'staff', 'admin'];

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

  const { data: profile, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', session.sub)
    .maybeSingle();

  if (error) {
    console.error('GET /api/profile failed', error);
    return NextResponse.json(
      { success: false, message: 'Could not load profile', code: 'PROFILE_LOAD_FAILED' },
      { status: 500 },
    );
  }
  if (!profile) {
    return NextResponse.json(
      { success: false, message: 'Profile not found', code: 'PROFILE_NOT_FOUND' },
      { status: 404 },
    );
  }

  return NextResponse.json({ success: true, data: profile });
}

export async function PUT(request: Request) {
  const body = await request.json();

  if (!body.id) {
    return NextResponse.json(
      { success: false, message: 'Profile id is required', code: 'VALIDATION_ERROR' },
      { status: 400 },
    );
  }

  const update: Record<string, unknown> = {};

  if (body.full_name !== undefined) {
    const fullName = String(body.full_name).trim();
    if (fullName.length < 2 || fullName.length > 80) {
      return NextResponse.json(
        { success: false, message: 'Name must be between 2 and 80 characters', code: 'VALIDATION_ERROR' },
        { status: 400 },
      );
    }
    update.full_name = fullName;
  }

  if (body.phone !== undefined) {
    const phone = String(body.phone).replace(/[\s()-]/g, '');
    if (phone && !/^\+?\d{7,15}$/.test(phone)) {
      return NextResponse.json(
        { success: false, message: 'Phone number is not valid', code: 'VALIDATION_ERROR' },
        { status: 400 },
      );
    }
    update.phone = phone || null;
  }

  if (body.shipping_address !== undefined) {
    update.shipping_address = String(body.shipping_address).trim() || null;
  }

  if (body.shipping_region !== undefined) {
    const region = String(body.shipping_region).toUpperCase();
    if (region && !SUPPORTED_REGIONS.includes(region)) {
      return NextResponse.json(
        { success: false, message: `We do not ship to ${region} yet`, code: 'REGION_NOT_SUPPORTED' },
        { status: 400 },
      );
    }
    update.shipping_region = region || null;
  }

  if (body.marketing_opt_in !== undefined) {
    update.marketing_opt_in = Boolean(body.marketing_opt_in);
  }

  if (body.role !== undefined) {
    if (!ROLES.includes(body.role)) {
      return NextResponse.json(
        { success: false, message: 'Unknown role', code: 'VALIDATION_ERROR' },
        { status: 400 },
      );
    }
    update.role = body.role;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json(
      { success: false, message: 'Nothing to update', code: 'VALIDATION_ERROR' },
      { status: 400 },
    );
  }

  const { data: profile, error } = await supabaseAdmin
    .from('profiles')
    .update(update)
    .eq('id', body.id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('PUT /api/profile failed', error);
    return NextResponse.json(
      { success: false, message: 'Could not save profile', code: 'PROFILE_SAVE_FAILED' },
      { status: 500 },
    );
  }
  if (!profile) {
    return NextResponse.json(
      { success: false, message: 'Profile not found', code: 'PROFILE_NOT_FOUND' },
      { status: 404 },
    );
  }

  return NextResponse.json({ success: true, data: profile });
}
