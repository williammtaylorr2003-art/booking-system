import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
    try {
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
            return NextResponse.json(
                { success: false, error: 'callerPhone is required' },
                { status: 400 }
            );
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

        return NextResponse.json({ success: true, call });
    } catch (error) {
        console.error('Log call error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to log call' },
            { status: 500 }
        );
    }
}
