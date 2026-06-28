
"use client";

import Link from "next/link";
import { usePathname, useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";
import React from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogOut } from "lucide-react";
import { useAuth, useDoc, useFirestore } from "@/firebase";
import { doc } from "firebase/firestore";

export function Header() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const pathname = usePathname();
  const { user, auth } = useAuth() || {};
  const router = useRouter();
  const firestore = useFirestore();

  const userProfileRef = React.useMemo(() => {
    if (!user || !firestore) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [user, firestore]);
  const { data: userProfile } = useDoc<{ role?: string }>(userProfileRef);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut();
      router.push('/');
    }
  };

  const navLinks = [
    { name: "Features", href: "/#features" },
    { name: "Our Vision", href: "/#vision" },
  ];

  const dashboardHref = userProfile?.role === 'provider' ? '/provider/dashboard' : '/dashboard';
  const showDashboardLink = user && !pathname.startsWith('/login');
  const showLoginButton = !user && pathname !== '/login';
  const showLogoutButton = !!user;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        isScrolled ? "border-b bg-background/80 backdrop-blur-lg" : "bg-transparent"
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-2">
            <Logo />
        </div>
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {link.name}
            </Link>
          ))}
           {showDashboardLink && (
             <Link href={dashboardHref} className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
                Dashboard
            </Link>
           )}
        </nav>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          {showLoginButton && (
            <Button asChild className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-accent/50">
              <Link href="/login">Sign Up / Login</Link>
            </Button>
          )}
          {showLogoutButton && (
            <Button variant="outline" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" /> Logout
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
