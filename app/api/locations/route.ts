import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

async function getLocations() {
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

        const response = NextResponse.json({ success: true, locations });

        // Add CORS headers to allow Vapi to access this endpoint
        response.headers.set('Access-Control-Allow-Origin', '*');
        response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

        return response;
    } catch (error) {
        console.error('Get locations error:', error);
        const errorResponse = NextResponse.json(
            { success: false, error: 'Failed to fetch locations' },
            { status: 500 }
        );

        // Add CORS headers to error responses too
        errorResponse.headers.set('Access-Control-Allow-Origin', '*');
        errorResponse.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        errorResponse.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

        return errorResponse;
    }
}

// Handle OPTIONS preflight requests
export async function OPTIONS() {
    const response = new NextResponse(null, { status: 204 });
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return response;
}

// Support GET for browser/testing
export async function GET() {
    return getLocations();
}

// Support POST for Vapi function calling
export async function POST() {
    return getLocations();
}
