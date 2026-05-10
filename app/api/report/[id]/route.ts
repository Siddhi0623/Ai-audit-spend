import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: 'Missing report ID' }, { status: 400 });
  }

  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('audits')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    // Strip private fields from public response
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { email, ...publicData } = data;
    return NextResponse.json(publicData);
  } catch (err) {
    console.error('Report fetch failed:', err);
    return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 });
  }
}
