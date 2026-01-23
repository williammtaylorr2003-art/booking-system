import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Sidebar from '@/components/Sidebar';
import Link from 'next/link';

export default async function LocationsPage() {
    const session = await auth();
    if (!session) return null;

    const locations = await prisma.location.findMany({
        orderBy: { suburb: 'asc' },
    });

    // Fetch stats for each location
    const locationsWithStats = await Promise.all(
        locations.map(async (location) => {
            const [bookingsCount, callsCount, revenue] = await Promise.all([
                // Count bookings for this location
                prisma.booking.count({
                    where: {
                        locationId: location.id,
                        status: { in: ['CONFIRMED', 'COMPLETED'] },
                    },
                }),
                // Count calls for this location
                prisma.call.count({
                    where: { locationId: location.id },
                }),
                // Calculate total revenue
                prisma.booking.aggregate({
                    where: {
                        locationId: location.id,
                        status: { in: ['CONFIRMED', 'COMPLETED'] },
                    },
                    _sum: { price: true },
                }),
            ]);

            return {
                ...location,
                bookingsCount,
                callsCount,
                totalRevenue: revenue._sum.price || 0,
            };
        })
    );

    return (
        <div className="flex">
            <Sidebar />

            <main className="flex-1 ml-[260px] p-8">
                <div className="fade-in">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold">Locations</h1>
                        <p className="text-gray-400 mt-1">Manage 8 Sydney locations • Click any location to view analytics</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {locationsWithStats.map((location) => (
                            <Link
                                key={location.id}
                                href={`/locations/${location.id}`}
                                className="block"
                            >
                                <div className={`card ${location.active ? 'card-gold' : ''} hover:scale-[1.02] transition-transform cursor-pointer`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-semibold" style={{ color: 'var(--primary)' }}>
                                                {location.name}
                                            </h3>
                                            <p className="text-sm text-gray-400">{location.suburb}</p>
                                        </div>
                                        <span
                                            className={`badge ${location.active ? 'badge-confirmed' : 'badge-cancelled'}`}
                                        >
                                            {location.active ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>

                                    <div className="space-y-2 text-sm mb-4">
                                        <div className="flex items-start">
                                            <span className="text-gray-400 mr-2">📍</span>
                                            <span>{location.address}</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="text-gray-400 mr-2">📞</span>
                                            <span>{location.phone}</span>
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="grid grid-cols-3 gap-3 mb-4 p-3 rounded" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                        <div className="text-center">
                                            <div className="text-xs text-gray-400 mb-1">Revenue</div>
                                            <div className="text-lg font-bold" style={{ color: 'var(--success)' }}>
                                                ${location.totalRevenue.toLocaleString()}
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-xs text-gray-400 mb-1">Bookings</div>
                                            <div className="text-lg font-bold" style={{ color: 'var(--primary)' }}>
                                                {location.bookingsCount}
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-xs text-gray-400 mb-1">Calls</div>
                                            <div className="text-lg font-bold text-blue-400">
                                                {location.callsCount}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-gray-700">
                                        <span className="text-sm" style={{ color: 'var(--primary)' }}>
                                            Click to view detailed analytics →
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
