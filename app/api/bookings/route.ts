import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateVapiRequest } from '@/lib/vapi-auth';
import { createVapiError } from '@/lib/vapi-responses';

// Add CORS headers to response
function addCORSHeaders(response: NextResponse) {
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');
    return response;
}

// Generate unique booking reference
function generateReference() {
    const date = new Date();
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `BK-${dateStr}-${random}`;
}

// Find next available time slots for a staff member
async function findNextAvailableSlots(
    staffId: string,
    fromTime: Date,
    durationMinutes: number,
    count: number = 3
) {
    const slots: Array<{ startTime: Date; endTime: Date }> = [];
    let checkTime = new Date(fromTime);

    // Check next 7 days for available slots
    for (let day = 0; day < 7 && slots.length < count; day++) {
        // Business hours: 9 AM to 5 PM
        for (let hour = 9; hour < 17 && slots.length < count; hour++) {
            const slotStart = new Date(checkTime);
            slotStart.setHours(hour, 0, 0, 0);
            const slotEnd = new Date(slotStart);
            slotEnd.setTime(slotStart.getTime() + durationMinutes * 60000);

            // Check if slot is available (no conflicts)
            const conflictCount = await prisma.booking.count({
                where: {
                    staffId,
                    status: { in: ['PENDING', 'CONFIRMED'] },
                    AND: [
                        { startTime: { lt: slotEnd } },
                        { endTime: { gt: slotStart } },
                    ],
                },
            });

            if (conflictCount === 0 && slotStart > new Date()) {
                slots.push({ startTime: slotStart, endTime: slotEnd });
            }
        }

        checkTime.setDate(checkTime.getDate() + 1);
    }

    return slots;
}

// Handle OPTIONS preflight
export async function OPTIONS() {
    return addCORSHeaders(new NextResponse(null, { status: 204 }));
}

// GET - Search bookings by phone, name, or location
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const phone = searchParams.get('phone');
        const name = searchParams.get('name');
        const location_id = searchParams.get('location_id');

        const where: any = {};
        if (phone) {
            where.customerPhone = { contains: phone };
        }
        if (name) {
            where.customerName = { contains: name };
        }
        if (location_id) {
            where.locationId = location_id;
        }

        const bookings = await prisma.booking.findMany({
            where,
            include: {
                location: true,
                staff: true,
            },
            orderBy: { startTime: 'desc' },
            take: 50, // Increased to show more bookings per location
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
        // Validate API key for external Vapi calls
        const auth = validateVapiRequest(request);
        if (!auth.valid) {
            return addCORSHeaders(NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            ));
        }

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
            // Get staff name for better error message
            const staff = await prisma.staff.findUnique({ where: { id: staffId } });
            const staffName = staff?.name || 'This staff member';

            // Find alternative time slots
            const alternatives = await findNextAvailableSlots(staffId, start, durationMinutes, 3);

            return addCORSHeaders(NextResponse.json(
                createVapiError(
                    'BOOKING_CONFLICT',
                    `${staffName} is already booked at that time`,
                    alternatives.length > 0
                        ? 'Would you like to book one of these alternative times instead?'
                        : 'Unfortunately, there are no available time slots in the next 7 days.',
                    alternatives.map((slot) => ({
                        description: `${slot.startTime.toLocaleDateString('en-AU', { weekday: 'long', month: 'long', day: 'numeric' })} at ${slot.startTime.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', hour12: true })}`,
                        data: {
                            staffId,
                            startTime: slot.startTime.toISOString(),
                            durationMinutes,
                        },
                    }))
                ),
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
