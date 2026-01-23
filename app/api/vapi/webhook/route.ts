import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Vapi webhook event types
type VapiEvent =
    | 'call.started'
    | 'call.ended'
    | 'assistant.message'
    | 'tool.called';

interface VapiWebhookPayload {
    event: VapiEvent;
    call: {
        id: string;
        phoneNumber?: string;
        customer?: { number: string };
        startedAt: string;
        endedAt?: string;
        cost?: number;
        transcript?: string;
    };
    message?: {
        role: 'user' | 'assistant';
        content: string;
        timestamp: string;
    };
    tool?: {
        name: string;
        parameters: any;
        result: any;
    };
}

export async function POST(request: NextRequest) {
    try {
        const payload: VapiWebhookPayload = await request.json();

        console.log('[Vapi Webhook]', payload.event, payload.call.id);

        switch (payload.event) {
            case 'call.started':
                await handleCallStarted(payload);
                break;

            case 'call.ended':
                await handleCallEnded(payload);
                break;

            case 'assistant.message':
                // Optional: Log individual messages for debugging
                console.log('[Vapi Message]', payload.message?.role, payload.message?.content?.substring(0, 50));
                break;

            case 'tool.called':
                await handleToolCalled(payload);
                break;
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('[Vapi Webhook Error]', error);
        return NextResponse.json(
            { success: false, error: 'Webhook processing failed' },
            { status: 500 }
        );
    }
}

async function handleCallStarted(payload: VapiWebhookPayload) {
    const phoneNumber = payload.call.phoneNumber || payload.call.customer?.number || 'Unknown';

    // Create or update call record
    await prisma.call.upsert({
        where: { vapiCallId: payload.call.id },
        create: {
            vapiCallId: payload.call.id,
            callerPhone: phoneNumber,
            callTime: new Date(payload.call.startedAt),
            aiSummary: 'Call in progress...',
        },
        update: {
            callerPhone: phoneNumber,
            callTime: new Date(payload.call.startedAt),
        },
    });

    console.log('[Call Started]', payload.call.id, phoneNumber);
}

async function handleCallEnded(payload: VapiWebhookPayload) {
    const startTime = new Date(payload.call.startedAt);
    const endTime = payload.call.endedAt ? new Date(payload.call.endedAt) : new Date();
    const durationSeconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

    await prisma.call.update({
        where: { vapiCallId: payload.call.id },
        data: {
            durationSeconds,
            vapiCost: payload.call.cost || null,
            transcript: payload.call.transcript || null,
            aiSummary: payload.call.transcript
                ? `Call completed (${durationSeconds}s)`
                : `Call completed without transcript (${durationSeconds}s)`,
        },
    });

    console.log('[Call Ended]', payload.call.id, `${durationSeconds}s`, `$${payload.call.cost || 0}`);
}

async function handleToolCalled(payload: VapiWebhookPayload) {
    console.log('[Tool Called]', payload.tool?.name, payload.call.id);

    // If create_booking was called successfully, link the booking to this call
    if (payload.tool?.name === 'create_booking' && payload.tool.result?.success) {
        const bookingId = payload.tool.result.booking?.id;

        if (bookingId) {
            await prisma.call.update({
                where: { vapiCallId: payload.call.id },
                data: {
                    linkedBookingId: bookingId,
                    outcome: 'BOOKING_CREATED',
                },
            });

            console.log('[Booking Linked]', payload.call.id, '→', bookingId);
        }
    }
}

// Handle OPTIONS preflight for CORS
export async function OPTIONS() {
    return new NextResponse(null, {
        status: 204,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
    });
}
