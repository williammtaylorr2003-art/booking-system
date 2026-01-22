import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// Generate unique booking reference
function generateReference() {
    const date = new Date();
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `BK-${dateStr}-${random}`;
}

//GET - Search bookings by phone or name
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const phone = searchParams.get('phone');
        const name = searchParams.get('name');

        if (!phone && !name) {
            return NextResponse.json(
                { success: false, error: 'phone or name parameter required' },
                { status: 400 }
            );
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

        return NextResponse.json({ success: true, bookings });
    } catch (error) {
        console.error('Search bookings error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to search bookings' },
            { status: 500 }
        );
    }
}

// POST - Create new booking
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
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
            return NextResponse.json(
                { success: false, error: 'Missing required fields' },
                { status: 400 }
            );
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
            return NextResponse.json(
                {
                    success: false,
                    error: 'Time slot conflict - staff already booked',
                    conflicts: conflicts.map((c) => c.reference),
                },
                { status: 409 }
            );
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
                createdByUserId: session?.user?.id || 'system',
            },
            include: {
                location: true,
                staff: true,
            },
        });

        // Create audit log
        if (session?.user?.id) {
            await prisma.auditLog.create({
                data: {
                    userId: session.user.id as string,
                    action: 'CREATED_BOOKING',
                    entityType: 'booking',
                    entityId: booking.id,
                    changes: JSON.stringify({ booking }),
                },
            });
        }

        return NextResponse.json({ success: true, booking, reference });
    } catch (error) {
        console.error('Create booking error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create booking' },
            { status: 500 }
        );
    }
}
