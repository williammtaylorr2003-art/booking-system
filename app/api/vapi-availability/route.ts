import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

async function getAvailability(locationId: string) {
    try {
        // Get staff assigned to this location
        const staff = await prisma.staff.findMany({
            where: {
                active: true,
                assignedLocationIds: {
                    contains: locationId,
                },
            },
            include: {
                availability: {
                    where: {
                        locationId,
                    },
                },
            },
        });

        // Format availability data
        const availability = staff.map((s) => ({
            staffId: s.id,
            name: s.name,
            phone: s.phone,
            rate: s.hourlyRate,
            schedule: s.availability.map((a) => ({
                dayOfWeek: a.dayOfWeek,
                startTime: a.startTime,
                endTime: a.endTime,
            })),
        }));

        const response = NextResponse.json({ success: true, availability });

        // Add CORS headers
        response.headers.set('Access-Control-Allow-Origin', '*');
        response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

        return response;
    } catch (error) {
        console.error('Get availability error:', error);
        const errorResponse = NextResponse.json(
            { success: false, error: 'Failed to fetch availability' },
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


// GET - for browser/testing (reads from query params)
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const locationId = searchParams.get('location_id');

    if (!locationId) {
        return NextResponse.json(
            { success: false, error: 'location_id is required' },
            { status: 400 }
        );
    }

    return getAvailability(locationId);
}

// POST - for Vapi function calling (reads from body)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const locationId = body.location_id;

        if (!locationId) {
            return NextResponse.json(
                { success: false, error: 'location_id is required' },
                { status: 400 }
            );
        }

        return getAvailability(locationId);
    } catch (error) {
        return NextResponse.json(
            { success: false, error: 'Invalid request body' },
            { status: 400 }
        );
    }
}
