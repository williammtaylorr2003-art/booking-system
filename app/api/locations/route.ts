import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const locations = await prisma.location.findMany({
            where: { active: true },
            select: {
                id: true,
                name: true,
                suburb: true,
                address: true,
                phone: true,
            },
            orderBy: { name: 'asc' },
        });

        return NextResponse.json({ success: true, locations });
    } catch (error) {
        console.error('Get locations error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch locations' },
            { status: 500 }
        );
    }
}
