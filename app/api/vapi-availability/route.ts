import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const locationId = searchParams.get('location_id');
        const startDate = searchParams.get('start'); // YYYY-MM-DD
        const endDate = searchParams.get('end'); // YYYY-MM-DD

        if (!locationId) {
            return NextResponse.json(
                { success: false, error: 'location_id is required' },
                { status: 400 }
            );
        }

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

        return NextResponse.json({ success: true, availability });
    } catch (error) {
        console.error('Get availability error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch availability' },
            { status: 500 }
        );
    }
}
