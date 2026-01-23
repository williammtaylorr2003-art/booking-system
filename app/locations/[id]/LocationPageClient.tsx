'use client';

import { useEffect, useState } from 'react';

interface LocationStats {
    stats: {
        period: string;
        totalRevenue: number;
        totalBookings: number;
        averageBookingValue: number;
        topStaff: Array<{
            staffId: string;
            name: string;
            revenue: number;
            count: number;
        }>;
    };
}

interface Booking {
    id: string;
    reference: string;
    customerName: string;
    customerPhone: string;
    startTime: string;
    durationMinutes: number;
    status: string;
    price: number;
    staff: {
        name: string;
    };
}

interface Location {
    id: string;
    name: string;
    suburb: string;
    address: string;
    phone: string;
}

export default function LocationPageClient({
    locationId,
    location
}: {
    locationId: string;
    location: Location;
}) {
    const [period, setPeriod] = useState<'all' | 'month' | 'week'>('month');
    const [stats, setStats] = useState<LocationStats | null>(null);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [period]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsRes, bookingsRes] = await Promise.all([
                fetch(`/api/locations/${locationId}/stats?period=${period}`),
                fetch(`/api/bookings?location_id=${locationId}`)
            ]);

            const [statsData, bookingsData] = await Promise.all([
                statsRes.json(),
                bookingsRes.json()
            ]);

            if (statsData.success) {
                setStats(statsData);
            }
            if (bookingsData.success) {
                setBookings(bookingsData.bookings);
            }
        } catch (error) {
            console.error('Error fetching location data:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex">
            <main className="flex-1 ml-[260px] p-8">
                <div className="fade-in">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold">{location.name}</h1>
                        <p className="text-gray-400 mt-1">{location.address} • {location.phone}</p>
                    </div>

                    {/* Period Selector */}
                    <div className="mb-6 flex gap-2">
                        <button
                            onClick={() => setPeriod('all')}
                            className={`btn ${period === 'all' ? '' : 'btn-secondary'}`}
                            disabled={loading}
                        >
                            All Time
                        </button>
                        <button
                            onClick={() => setPeriod('month')}
                            className={`btn ${period === 'month' ? '' : 'btn-secondary'}`}
                            disabled={loading}
                        >
                            Last 30 Days
                        </button>
                        <button
                            onClick={() => setPeriod('week')}
                            className={`btn ${period === 'week' ? '' : 'btn-secondary'}`}
                            disabled={loading}
                        >
                            Last 7 Days
                        </button>
                    </div>

                    {loading ? (
                        <div className="text-center py-20">
                            <div className="text-xl text-gray-400">Loading...</div>
                        </div>
                    ) : stats ? (
                        <>
                            {/* Stats Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                <div className="stat-card">
                                    <div className="stat-label">Total Revenue</div>
                                    <div className="stat-value" style={{ color: 'var(--success)' }}>
                                        ${stats.stats.totalRevenue.toFixed(0)}
                                    </div>
                                    <div className="text-sm text-gray-400">{stats.stats.totalBookings} bookings</div>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-label">Average Booking</div>
                                    <div className="stat-value">${stats.stats.averageBookingValue.toFixed(0)}</div>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-label">Top Performer</div>
                                    {stats.stats.topStaff.length > 0 ? (
                                        <>
                                            <div className="stat-value">{stats.stats.topStaff[0].name}</div>
                                            <div className="text-sm text-gray-400">
                                                ${stats.stats.topStaff[0].revenue.toFixed(0)} ({stats.stats.topStaff[0].count} bookings)
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-gray-400">No data</div>
                                    )}
                                </div>
                            </div>

                            {/* Top Staff */}
                            {stats.stats.topStaff.length > 1 && (
                                <div className="card mb-8">
                                    <h2 className="text-xl font-semibold mb-4">Top Performers</h2>
                                    <div className="space-y-3">
                                        {stats.stats.topStaff.map((staff, index) => (
                                            <div key={staff.staffId} className="flex justify-between items-center p-3 rounded" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                                <div>
                                                    <span className="text-2xl mr-3">{index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '💎'}</span>
                                                    <span className="font-medium">{staff.name}</span>
                                                    <span className="text-sm text-gray-400 ml-3">{staff.count} bookings</span>
                                                </div>
                                                <div className="text-lg font-bold" style={{ color: 'var(--success)' }}>
                                                    ${staff.revenue.toFixed(0)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Bookings Table */}
                            <div className="card">
                                <h2 className="text-xl font-semibold mb-4">Recent Bookings</h2>
                                {bookings.length === 0 ? (
                                    <p className="text-gray-400 text-center py-8">No bookings for this location yet</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="table">
                                            <thead>
                                                <tr>
                                                    <th>Reference</th>
                                                    <th>Customer</th>
                                                    <th>Staff</th>
                                                    <th>Date/Time</th>
                                                    <th>Duration</th>
                                                    <th>Price</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {bookings.slice(0, 20).map((booking) => (
                                                    <tr key={booking.id}>
                                                        <td className="font-mono text-sm">{booking.reference}</td>
                                                        <td>
                                                            <div>{booking.customerName}</div>
                                                            <div className="text-xs text-gray-500">{booking.customerPhone}</div>
                                                        </td>
                                                        <td>{booking.staff.name}</td>
                                                        <td>{new Date(booking.startTime).toLocaleString()}</td>
                                                        <td>{booking.durationMinutes} min</td>
                                                        <td className="font-semibold">${booking.price}</td>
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
                        </>
                    ) : (
                        <div className="text-center text-gray-400 py-20">Failed to load stats</div>
                    )}
                </div>
            </main>
        </div>
    );
}
