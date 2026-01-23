import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateVapiRequest } from '@/lib/vapi-auth';

// Add CORS headers to response
function addCORSHeaders(response: NextResponse) {
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');
    return response;
}

// Handle OPTIONS preflight
export async function OPTIONS() {
    return addCORSHeaders(new NextResponse(null, { status: 204 }));
}

export async function POST(request: NextRequest) {
    try {
        // Validate API key (optional for backward compatibility with manual logging)
        const auth = validateVapiRequest(request);
        if (!auth.valid) {
            console.warn('[Calls API] Unauthorized access attempt');
            return addCORSHeaders(NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            ));
        }

        const body = await request.json();

        const {
            locationId,
            callerPhone,
            transcript,
            aiSummary,
            outcome,
            tags,
            linkedBookingId,
        } = body;

        if (!callerPhone) {
            return addCORSHeaders(NextResponse.json(
                { success: false, error: 'callerPhone is required' },
                { status: 400 }
            ));
        }

        const call = await prisma.call.create({
            data: {
                locationId: locationId || null,
                callerPhone,
                callTime: new Date(),
                transcript: transcript || null,
                aiSummary: aiSummary || null,
                outcome: outcome || null,
                tags: tags ? JSON.stringify(tags) : null,
                linkedBookingId: linkedBookingId || null,
            },
        });

        return addCORSHeaders(NextResponse.json({ success: true, call }));
    } catch (error) {
        console.error('Log call error:', error);
        return addCORSHeaders(NextResponse.json(
            { success: false, error: 'Failed to log call' },
            { status: 500 }
        ));
    }
}
