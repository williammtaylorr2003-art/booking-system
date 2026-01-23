import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Add CORS headers to response
function addCORSHeaders(response: NextResponse) {
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return response;
}

// Generate unique booking reference
function generateReference() {
    const date = new Date();
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `BK-${dateStr}-${random}`;
}

// Handle OPTIONS preflight
export async function OPTIONS() {
    return addCORSHeaders(new NextResponse(null, { status: 204 }));
}

// GET - Search bookings by phone or name
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const phone = searchParams.get('phone');
        const name = searchParams.get('name');

        if (!phone && !name) {
            return addCORSHeaders(NextResponse.json(
                { success: false, error: 'phone or name parameter required' },
                { status: 400 }
            ));
        }

        const where: any = {};
        if (phone) {
            where.customerPhone = { contains: phone };
        }
        if (name) {
            where.customerName = { contains: name };
        }

        const bookings = await prisma.booking.findMany({
            where,
            include: {
                location: true,
                staff: true,
            },
            orderBy: { startTime: 'desc' },
            take: 10,
        });

        return addCORSHeaders(NextResponse.json({ success: true, bookings }));
    } catch (error) {
        console.error('Search bookings error:', error);
        return addCORSHeaders(NextResponse.json(
            { success: false, error: 'Failed to search bookings' },
            { status: 500 }
        ));

    }
}

// POST - Create new booking
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const {
            locationId,
            staffId,
            customerName,
            customerPhone,
            startTime,
            durationMinutes,
            price,
            notes,
        } = body;

        // Validate required fields
        if (!locationId || !staffId || !customerName || !customerPhone || !startTime || !durationMinutes) {
            return addCORSHeaders(NextResponse.json(
                { success: false, error: 'Missing required fields' },
                { status: 400 }
            ));
        }

        // Generate booking reference
        const reference = generateReference();

        // Calculate end time
        const start = new Date(startTime);
        const end = new Date(start.getTime() + durationMinutes * 60000);

        // Check for conflicts
        const conflicts = await prisma.booking.findMany({
            where: {
                staffId,
                status: { in: ['PENDING', 'CONFIRMED'] },
                AND: [
                    {
                        startTime: {
                            lt: end,
                        },
                    },
                    {
                        endTime: {
                            gt: start,
                        },
                    },
                ],
            },
        });

        if (conflicts.length > 0) {
            return addCORSHeaders(NextResponse.json(
                {
                    success: false,
                    error: 'Time slot conflict - staff already booked',
                    conflicts: conflicts.map((c: any) => c.reference),
                },
                { status: 409 }
            ));
        }

        // Get or create system user for Vapi API bookings
        let systemUser = await prisma.user.findFirst({
            where: { email: 'system@hqcrm.com' },
        });

        if (!systemUser) {
            const bcrypt = require('bcryptjs');
            const hash = await bcrypt.hash('system', 10);
            systemUser = await prisma.user.create({
                data: {
                    email: 'system@hqcrm.com',
                    passwordHash: hash,
                    name: 'System (Vapi API)',
                    role: 'OWNER',
                },
            });
        }

        // Create booking
        const booking = await prisma.booking.create({
            data: {
                reference,
                locationId,
                staffId,
                customerName,
                customerPhone,
                startTime: start,
                endTime: end,
                durationMinutes,
                status: 'PENDING',
                price: price || null,
                notes: notes || null,
                createdByUserId: systemUser.id,
            },
            include: {
                location: true,
                staff: true,
            },
        });

        // Create audit log
        await prisma.auditLog.create({
            data: {
                userId: systemUser.id,
                action: 'CREATED_BOOKING',
                entityType: 'booking',
                entityId: booking.id,
                changes: JSON.stringify({ booking }),
            },
        });

        return addCORSHeaders(NextResponse.json({ success: true, booking, reference }));
    } catch (error) {
        console.error('Create booking error:', error);
        return addCORSHeaders(NextResponse.json(
            { success: false, error: 'Failed to create booking' },
            { status: 500 }
        ));
    }
}
