import { NextResponse } from 'next/server';
import { fetchTodayAnswer } from '@/lib/canuckle';

export async function GET() {
  try {
    const result = await fetchTodayAnswer();
    return NextResponse.json(result);
  } catch (_error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch today\'s answer' },
      { status: 500 }
    );
  }
}
