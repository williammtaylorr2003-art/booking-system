import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Sidebar from '@/components/Sidebar';

export default async function LocationsPage() {
    const session = await auth();
    if (!session) return null;

    const locations = await prisma.location.findMany({
        orderBy: { suburb: 'asc' },
    });

    return (
        <div className="flex">
            <Sidebar />

            <main className="flex-1 ml-[260px] p-8">
                <div className="fade-in">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold">Locations</h1>
                        <p className="text-gray-400 mt-1">Manage 8 Sydney locations</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {locations.map((location) => (
                            <div key={location.id} className={`card ${location.active ? 'card-gold' : ''}`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-xl font-semibold" style={{ color: 'var(--primary)' }}>
                                            {location.name}
                                        </h3>
                                        <p className="text-sm text-gray-400">{location.suburb}</p>
                                    </div>
                                    <span
                                        className={`badge ${location.active ? 'badge-confirmed' : 'badge-cancelled'
                                            }`}
                                    >
                                        {location.active ? 'Active' : 'Inactive'}
                                    </span>
                                </div>

                                <div className="space-y-2 text-sm">
                                    <div className="flex items-start">
                                        <span className="text-gray-400 mr-2">📍</span>
                                        <span>{location.address}</span>
                                    </div>
                                    <div className="flex items-center">
                                        <span className="text-gray-400 mr-2">📞</span>
                                        <span>{location.phone}</span>
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-t border-gray-700 flex gap-2">
                                    <button className="text-sm text-blue-400 hover:text-blue-300">
                                        Edit
                                    </button>
                                    <button className="text-sm text-gray-400 hover:text-gray-300">
                                        View Bookings
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
