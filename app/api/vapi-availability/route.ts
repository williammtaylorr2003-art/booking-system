import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateVapiRequest } from '@/lib/vapi-auth';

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

        // Format availability data with AI-friendly summaries
        const availability = staff.map((s: typeof staff[0]) => {
            const scheduleText = s.availability
                .map((a: typeof s.availability[0]) => {
                    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                    return `${days[a.dayOfWeek]} ${a.startTime}-${a.endTime}`;
                })
                .join(', ');

            return {
                staffId: s.id,
                name: s.name,
                phone: s.phone,
                rate: s.hourlyRate,
                schedule: s.availability.map((a: typeof s.availability[0]) => ({
                    dayOfWeek: a.dayOfWeek,
                    startTime: a.startTime,
                    endTime: a.endTime,
                })),
                // AI-friendly summary
                summary: scheduleText
                    ? `${s.name} is available ${scheduleText}. Rate is $${s.hourlyRate}/hour.`
                    : `${s.name} - Rate is $${s.hourlyRate}/hour. No regular schedule set.`,
            };
        });

        const response = NextResponse.json({
            success: true,
            availability,
            // Quick summary for AI
            staffCount: availability.length,
            staffNames: availability.map((a: typeof availability[0]) => a.name),
            quickSummary: availability.length === 0
                ? 'No staff available at this location'
                : `${availability.length} staff available: ${availability.map((a: typeof availability[0]) => a.name).join(', ')}`,
        });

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
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');
    return response;
}


// GET - for browser/testing (reads from query params)
export async function GET(request: NextRequest) {
    // Validate API key
    const auth = validateVapiRequest(request);
    if (!auth.valid) {
        return NextResponse.json(
            { success: false, error: 'Unauthorized' },
            { status: 401 }
        );
    }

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
        // Validate API key
        const auth = validateVapiRequest(request);
        if (!auth.valid) {
            return NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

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
