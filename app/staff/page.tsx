import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Sidebar from '@/components/Sidebar';
import Link from 'next/link';

export default async function StaffPage() {
    const session = await auth();
    if (!session) return null;

    const staff = await prisma.staff.findMany({
        orderBy: { name: 'asc' },
    });

    const locations = await prisma.location.findMany({
        where: { active: true },
        orderBy: { name: 'asc' },
    });

    return (
        <div className="flex">
            <Sidebar />

            <main className="flex-1 ml-[260px] p-8">
                <div className="fade-in">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold">Staff Management</h1>
                            <p className="text-gray-400 mt-1">Manage girls across all locations</p>
                        </div>
                        <button className="btn-primary">+ Add Staff</button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {staff.map((member) => {
                            const assignedLocs = JSON.parse(member.assignedLocationIds);
                            const locationNames = locations
                                .filter((l) => assignedLocs.includes(l.id))
                                .map((l) => l.name);

                            return (
                                <div key={member.id} className="card">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-lg font-semibold">{member.name}</h3>
                                            <p className="text-sm text-gray-400">{member.phone}</p>
                                        </div>
                                        <span
                                            className={`badge ${member.active ? 'badge-confirmed' : 'badge-cancelled'
                                                }`}
                                        >
                                            {member.active ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>

                                    <div className="space-y-2 text-sm">
                                        <div>
                                            <span className="text-gray-400">Rate:</span>{' '}
                                            <span className="font-medium">
                                                ${member.hourlyRate || 'N/A'}/hr
                                            </span>
                                        </div>

                                        <div>
                                            <span className="text-gray-400">Locations:</span>
                                            <div className="mt-1 flex flex-wrap gap-1">
                                                {locationNames.map((name) => (
                                                    <span
                                                        key={name}
                                                        className="px-2 py-1 text-xs rounded-md"
                                                        style={{
                                                            background: 'rgba(212, 175, 55, 0.1)',
                                                            color: 'var(--primary)',
                                                        }}
                                                    >
                                                        {name}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        {member.notes && (
                                            <div>
                                                <span className="text-gray-400">Notes:</span>
                                                <p className="text-xs mt-1">{member.notes}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-gray-700 flex gap-2">
                                        <button className="text-sm text-blue-400 hover:text-blue-300">
                                            Edit
                                        </button>
                                        <button className="text-sm text-gray-400 hover:text-gray-300">
                                            View Schedule
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>
        </div>
    );
}
