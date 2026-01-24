import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import CalendarView from './CalendarView';

export default async function CalendarPage() {
    const session = await auth();
    if (!session) return null;

    // Fetch all locations for the filter
    const locations = await prisma.location.findMany({
        where: { active: true },
        orderBy: { name: 'asc' },
    });

    // Fetch upcoming bookings (next 30 days)
    const now = new Date();
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(now.getDate() + 30);

    const bookings = await prisma.booking.findMany({
        where: {
            startTime: {
                gte: now,
                lte: thirtyDaysLater,
            },
        },
        include: {
            location: true,
            staff: true,
        },
        orderBy: { startTime: 'asc' },
    });

    return <CalendarView locations={locations} initialBookings={bookings as any} />;
}
