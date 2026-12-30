import Link from "next/link";
import { getCurrentUser} from "@/lib/auth/dal";

export default async function AdminBar() {
    const user = await getCurrentUser();
    if (!user) return null;

    return (
        <>
            {/* Mengisi variabel CSS supaya Navbar turun sebesar tinggi bar ini */}
            <style>{`:root{--admin-bar:40px}`}</style>

            <div className="fixed inset-x-0 top-0 z-40 flex h-10 items-center justify-between bg-slate-900 px-4 text-sm text-white sm:px-6">
                <span className="truncate font-[500]">
                    Login sebagai {user.name}
                </span>
                <Link
                    href="/admin/dashboard"
                    className="shrink-0 rounded bg-white/10 px-3 py-1 font-[600] hover:bg-white/20"
                >
                    Ke Dashboard
                </Link>
            </div>
        </>
    );
}