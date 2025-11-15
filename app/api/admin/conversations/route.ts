import { NextRequest, NextResponse } from 'next/server';
import { getAllConversations } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    // Simple admin password protection
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const authHeader = req.headers.get('authorization');

    if (!authHeader || authHeader !== `Bearer ${adminPassword}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const conversations = getAllConversations();
    return NextResponse.json({ conversations });
  } catch (error) {
    console.error('Admin API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch conversations' },
      { status: 500 }
    );
  }
}
