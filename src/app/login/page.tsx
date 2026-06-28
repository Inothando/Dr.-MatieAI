
"use client";

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/logo";
import Link from 'next/link';
import { useAuth, signInWithPopup, initializeFirebase } from '@/firebase';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { addSubscriber } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 48 48" {...props}>
            <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
            <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
            <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path>
            <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C42.012,35.836,44,30.138,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
        </svg>
    );
}

export default function LoginPage() {
  const router = useRouter();
  const { user, auth } = useAuth() || {};
  const { googleProvider } = initializeFirebase();
  const [isCheckingRedirect, setIsCheckingRedirect] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    } else {
        setIsCheckingRedirect(false);
    }
  }, [user, router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
        variant: "destructive",
        title: "Manual Login Disabled",
        description: "Please use the 'Sign in with Google' option to access your account."
    });
  };

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      // After successful sign-in, automatically subscribe the user
      if (result.user && result.user.email) {
          await addSubscriber(result.user.email);
          toast({
            title: "Welcome!",
            description: "You've been added to our mailing list for updates.",
          });
      }
      // Successful sign-in is handled by the useAuth hook, which will redirect to /dashboard
    } catch (error: any) {
      // This error code is triggered when the user closes the popup.
      // We can safely ignore it.
      if (error.code !== 'auth/cancelled-popup-request') {
        console.error("Error signing in with Google: ", error);
        toast({
          variant: "destructive",
          title: "Sign-in Error",
          description: "Could not sign in with Google. Please try again."
        });
      }
    }
  };
  
  if (isCheckingRedirect || user) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Checking your sign-in status...</p>
        </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
       <div className="absolute top-8 left-8">
         <Logo />
       </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>
            Use Google to sign in to your account.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
            <CardContent className="grid gap-4">
              <Button 
                variant="outline" 
                type="button" 
                onClick={handleGoogleSignIn}
                className="bg-white hover:bg-neutral-100 text-black dark:bg-white dark:hover:bg-neutral-100 dark:text-black"
              >
                  <GoogleIcon className="mr-2 h-4 w-4" />
                  Sign in with Google
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>

            <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="m@example.com" required />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required />
            </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
                <Button className="w-full" type="submit">Sign In</Button>
                 <div className="text-center text-sm">
                    <Link href="#" className="underline">
                        Forgot your password?
                    </Link>
                </div>
            </CardFooter>
        </form>
         <div className="mt-4 text-center text-sm mb-6">
            Don&apos;t have an account?{' '}
            <Link href="#" className="underline">
                Sign up
            </Link>
        </div>
      </Card>
    </div>
  );
}
