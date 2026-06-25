import { useState } from "react"
import { ArrowUpRight, LogOut } from "lucide-react" // Sesuaikan jika kamu memakai library icon lain
import { signOut } from "auth-astro/client"

interface UserSession {
    name: string
    email: string
    avatar: string
}

interface SidebarAuthProps {
    user: UserSession | null
    currentPath?: string
}

export function SidebarAuth({ user, currentPath = "/" }: SidebarAuthProps) {
    const [isOpen, setIsOpen] = useState(false)

    // KONDISI 1: JIKA USER BELUM LOGIN (Menggunakan desain aslimu)
    if (!user) {
        const loginUrl = `/auth?callbackUrl=${encodeURIComponent(currentPath)}`
        return (
            <a href={loginUrl} className="group block outline-none hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 w-full">
                <div className="flex flex-col rounded-2xl border border-border bg-background p-1 shadow-sm w-full group-hover:border-zinc-400 dark:group-hover:border-zinc-700 transition-colors duration-200">
                    <div className="flex w-full items-center justify-between gap-4 p-3 pb-3 border-border/60">
                        <div className="flex flex-col text-left">
                            <p className="text-sm font-semibold text-foreground leading-tight">
                                Sign in
                            </p>
                            <span className="text-xs text-muted-foreground mt-1 leading-normal">
                                To access all features and personalization
                            </span>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                </div>
            </a>
        )
    }

    // KONDISI 2: JIKA USER SUDAH LOGIN (Menampilkan Avatar & Menu Logout)
    return (
        <div className="relative w-full">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center gap-3 rounded-2xl border border-border bg-background p-3 shadow-sm hover:bg-accent/50 hover:border-zinc-400 dark:hover:border-zinc-700 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 text-left focus:outline-none"
            >
                <img
                    src={user.avatar || "/placeholder-avatar.png"}
                    alt={user.name}
                    className="w-10 h-10 rounded-full object-cover border border-border/60"
                />
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground leading-tight truncate">
                        {user.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 leading-normal truncate">
                        {user.email}
                    </p>
                </div>
            </button>

            {/* Dropdown Menu Logout */}
            {isOpen && (
                <div className="absolute top-full mt-2 left-0 right-0 z-50 rounded-xl border border-border bg-popover p-1.5 shadow-md animate-in slide-in-from-top-2 duration-150">
                    <button
                        onClick={() => signOut()}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors border-none text-left bg-transparent"
                    >
                        <LogOut className="h-4 w-4" />
                        Log out
                    </button>
                </div>
            )}
        </div>
    )
}