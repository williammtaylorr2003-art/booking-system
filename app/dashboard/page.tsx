import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { format, startOfToday, startOfWeek, startOfMonth, endOfToday, endOfWeek, endOfMonth } from 'date-fns';
import Sidebar from '@/components/Sidebar';

export default async function DashboardPage() {
    const session = await auth();
    if (!session) return null;

    const now = new Date();
    const todayStart = startOfToday();
    const todayEnd = endOfToday();
    const weekStart = startOfWeek(now);
    const weekEnd = endOfWeek(now);
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    // Revenue statistics
    const [todayBookings, weekBookings, monthBookings] = await Promise.all([
        prisma.booking.findMany({
            where: {
                startTime: { gte: todayStart, lte: todayEnd },
                status: { in: ['CONFIRMED', 'COMPLETED'] },
            },
        }),
        prisma.booking.findMany({
            where: {
                startTime: { gte: weekStart, lte: weekEnd },
                status: { in: ['CONFIRMED', 'COMPLETED'] },
            },
        }),
        prisma.booking.findMany({
            where: {
                startTime: { gte: monthStart, lte: monthEnd },
                status: { in: ['CONFIRMED', 'COMPLETED'] },
            },
        }),
    ]);

    const todayRevenue = todayBookings.reduce((sum, b) => sum + (b.price || 0), 0);
    const weekRevenue = weekBookings.reduce((sum, b) => sum + (b.price || 0), 0);
    const monthRevenue = monthBookings.reduce((sum, b) => sum + (b.price || 0), 0);

    // Upcoming bookings
    const upcomingBookings = await prisma.booking.findMany({
        where: {
            startTime: { gte: now },
            status: { in: ['PENDING', 'CONFIRMED'] },
        },
        include: {
            location: true,
            staff: true,
        },
        orderBy: { startTime: 'asc' },
        take: 10,
    });

    // Calls summary
    const [totalCalls, answeredCalls, bookingCalls] = await Promise.all([
        prisma.call.count({
            where: { callTime: { gte: monthStart, lte: monthEnd } },
        }),
        prisma.call.count({
            where: {
                callTime: { gte: monthStart, lte: monthEnd },
                outcome: { not: 'NO_ANSWER' },
            },
        }),
        prisma.call.count({
            where: {
                callTime: { gte: monthStart, lte: monthEnd },
                outcome: 'BOOKING_CREATED',
            },
        }),
    ]);

    const conversionRate = answeredCalls > 0 ? ((bookingCalls / answeredCalls) * 100).toFixed(1) : '0';

    return (
        <div className="flex">
            <Sidebar />

            <main className="flex-1 ml-[260px] p-8">
                <div className="fade-in">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold">Dashboard</h1>
                        <p className="text-gray-400 mt-1">Welcome back, {session.user?.name}</p>
                    </div>

                    {/* Revenue Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="stat-card">
                            <div className="stat-label">Today's Revenue</div>
                            <div className="stat-value">${todayRevenue.toFixed(0)}</div>
                            <div className="text-sm text-gray-400">{todayBookings.length} bookings</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-label">This Week</div>
                            <div className="stat-value">${weekRevenue.toFixed(0)}</div>
                            <div className="text-sm text-gray-400">{weekBookings.length} bookings</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-label">This Month</div>
                            <div className="stat-value">${monthRevenue.toFixed(0)}</div>
                            <div className="text-sm text-gray-400">{monthBookings.length} bookings</div>
                        </div>
                    </div>

                    {/* Calls Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="card">
                            <div className="text-sm text-gray-400">Total Calls (Month)</div>
                            <div className="text-2xl font-bold mt-2">{totalCalls}</div>
                        </div>

                        <div className="card">
                            <div className="text-sm text-gray-400">Answered Calls</div>
                            <div className="text-2xl font-bold mt-2">{answeredCalls}</div>
                            <div className="text-xs text-gray-500">
                                {totalCalls > 0 ? ((answeredCalls / totalCalls) * 100).toFixed(0) : 0}% answer rate
                            </div>
                        </div>

                        <div className="card">
                            <div className="text-sm text-gray-400">Conversion Rate</div>
                            <div className="text-2xl font-bold mt-2" style={{ color: 'var(--primary)' }}>
                                {conversionRate}%
                            </div>
                            <div className="text-xs text-gray-500">{bookingCalls} bookings from calls</div>
                        </div>
                    </div>

                    {/* Upcoming Bookings */}
                    <div className="card">
                        <h2 className="text-xl font-semibold mb-4">Upcoming Bookings</h2>

                        {upcomingBookings.length === 0 ? (
                            <p className="text-gray-400">No upcoming bookings</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Reference</th>
                                            <th>Time</th>
                                            <th>Customer</th>
                                            <th>Location</th>
                                            <th>Staff</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {upcomingBookings.map((booking) => (
                                            <tr key={booking.id}>
                                                <td className="font-mono text-sm">{booking.reference}</td>
                                                <td>{format(booking.startTime, 'MMM d, h:mm a')}</td>
                                                <td>{booking.customerName}</td>
                                                <td>{booking.location.name}</td>
                                                <td>{booking.staff.name}</td>
                                                <td>
                                                    <span className={`badge badge-${booking.status.toLowerCase()}`}>
                                                        {booking.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
