import { NextResponse } from 'next/server';
import { fetchArchive } from '@/lib/canuckle';

export async function GET() {
  try {
    const result = await fetchArchive();
    return NextResponse.json(result);
  } catch (_error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch archive' },
      { status: 500 }
    );
  }
}
