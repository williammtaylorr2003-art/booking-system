import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Add CORS headers
function addCORSHeaders(response: NextResponse) {
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return response;
}

export async function OPTIONS() {
    return addCORSHeaders(new NextResponse(null, { status: 204 }));
}

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { searchParams } = new URL(request.url);
        const period = searchParams.get('period') || 'all'; // 'all', 'month', 'week'

        const resolvedParams = await params;
        const locationId = resolvedParams.id;

        // Calculate date range based on period
        const now = new Date();
        let startDate: Date;

        switch (period) {
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                break;
            case 'all':
            default:
                startDate = new Date(0); // Beginning of time
                break;
        }

        // Get bookings for this location in the time period
        const bookings = await prisma.booking.findMany({
            where: {
                locationId,
                createdAt: {
                    gte: startDate,
                },
                status: {
                    in: ['CONFIRMED', 'COMPLETED'],
                },
            },
            include: {
                staff: true,
            },
        });

        // Calculate total revenue
        const totalRevenue = bookings.reduce((sum: number, booking: typeof bookings[0]) => {
            return sum + (booking.price || 0);
        }, 0);

        // Calculate bookings count
        const totalBookings = bookings.length;

        // Revenue by staff
        const revenueByStaff: Record<string, { name: string; revenue: number; count: number }> = {};
        bookings.forEach((booking: typeof bookings[0]) => {
            const staffId = booking.staffId;
            const staffName = booking.staff.name;
            if (!revenueByStaff[staffId]) {
                revenueByStaff[staffId] = { name: staffName, revenue: 0, count: 0 };
            }
            revenueByStaff[staffId].revenue += booking.price || 0;
            revenueByStaff[staffId].count += 1;
        });

        // Sort staff by revenue
        const topStaff = Object.entries(revenueByStaff)
            .map(([id, data]) => ({ staffId: id, ...data }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);

        // Get location details
        const location = await prisma.location.findUnique({
            where: { id: locationId },
        });

        const response = NextResponse.json({
            success: true,
            location,
            stats: {
                period,
                totalRevenue,
                totalBookings,
                averageBookingValue: totalBookings > 0 ? totalRevenue / totalBookings : 0,
                topStaff,
            },
        });

        return addCORSHeaders(response);
    } catch (error) {
        console.error('Get location stats error:', error);
        return addCORSHeaders(
            NextResponse.json(
                { success: false, error: 'Failed to fetch location stats' },
                { status: 500 }
            )
        );
    }
}
