import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  let body: { auditId: string; email: string; company?: string; role?: string; honeypot?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // Honeypot anti-spam: if filled, silently reject
  if (body.honeypot) {
    return NextResponse.json({ success: true });
  }

  const { auditId, email, company, role } = body;

  if (!email || !auditId) {
    return NextResponse.json({ error: 'Email and auditId are required' }, { status: 400 });
  }

  // Basic email validation
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(email)) {
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
  }

  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const supabase = getSupabaseAdmin();

      // Upsert lead
      await supabase.from('leads').upsert({
        email,
        audit_id: auditId,
        company: company ?? null,
        role: role ?? null,
        created_at: new Date().toISOString(),
      });

      // Link email to audit
      await supabase.from('audits').update({ email, company, role }).eq('id', auditId);
    }
  } catch (err) {
    console.error('Lead capture failed:', err);
    return NextResponse.json({ error: 'Failed to save lead' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
