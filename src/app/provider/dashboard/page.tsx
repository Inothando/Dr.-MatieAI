
"use client";

import { useAuth, useCollection, useDoc, useFirestore } from "@/firebase";
import { doc, collection, query, where, updateDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, ShieldOff, ArrowLeft, Video, User, Clock, Check, X, CreditCard, Sparkles, TrendingUp, Handshake, Zap, BadgeCheck, Globe, Bot, Building2, Users, ArrowUpRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { FirestorePermissionError } from "@/firebase/errors";
import { errorEmitter } from "@/firebase/error-emitter";
import type { ProviderProfile } from "@/lib/types";
import { ProfileEditor } from "@/components/provider/profile-editor";
import { Badge } from "@/components/ui/badge";

interface Appointment {
  id: string;
  userId: string;
  userName: string;
  providerId: string;
  status: 'pending' | 'accepted' | 'declined' | 'completed' | 'canceled';
  preferredDate: string;
  preferredTime: string;
  reason?: string;
  videoCallId: string;
}

const AppointmentCard = ({ appointment, onStatusChange }: { appointment: Appointment, onStatusChange: (id: string, status: Appointment['status']) => void }) => {
    return (
        <Card className="bg-secondary/30">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-lg">{appointment.userName}</CardTitle>
                        <CardDescription>{appointment.preferredDate} at {appointment.preferredTime}</CardDescription>
                    </div>
                     <div className="flex items-center gap-2">
                        {appointment.status === 'pending' && (
                            <>
                                <Button size="sm" variant="outline" className="border-green-500 text-green-500 hover:bg-green-500 hover:text-white" onClick={() => onStatusChange(appointment.id, 'accepted')}><Check className="mr-2" /> Accept</Button>
                                <Button size="sm" variant="outline" className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white" onClick={() => onStatusChange(appointment.id, 'declined')}><X className="mr-2" /> Decline</Button>
                            </>
                        )}
                        {appointment.status === 'accepted' && (
                             <Button asChild size="sm">
                                <Link href={`/video/${appointment.videoCallId}`}>
                                    <Video className="mr-2" /> Join Call
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                {appointment.reason && <p className="text-sm"><strong className="font-semibold">Reason:</strong> {appointment.reason}</p>}
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5"><User /> Patient ID: ...{appointment.userId.slice(-6)}</span>
                    <span className="flex items-center gap-1.5"><Clock /> {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}</span>
                </div>
            </CardContent>
        </Card>
    );
};


const ProviderDashboardPage = () => {
    const { user } = useAuth();
    const firestore = useFirestore();
    const router = useRouter();
    const { toast } = useToast();
    
    const userProfileRef = useMemo(() => {
        if (!user || !firestore) return null;
        return doc(firestore, `users/${user.uid}`);
    }, [user, firestore]);
    const { data: userProfile, loading: profileLoading } = useDoc<{ role?: string }>(userProfileRef);

    const providerProfileRef = useMemo(() => {
        if (!user || !firestore) return null;
        return doc(firestore, `providerProfiles/${user.uid}`);
    }, [user, firestore]);
    const { data: providerProfile, loading: providerProfileLoading } = useDoc<ProviderProfile>(providerProfileRef);

    useEffect(() => {
        if (!profileLoading && !user) {
            router.push('/login');
        }
    }, [user, profileLoading, router]);
    
    const appointmentsQuery = useMemo(() => {
        if (!user || !firestore || userProfile?.role !== 'provider') return null;
        return query(collection(firestore, 'appointments'), where('providerId', '==', user.uid));
    }, [user, firestore, userProfile]);

    const { data: appointments, loading: appointmentsLoading } = useCollection<Appointment>(appointmentsQuery);

    const handleStatusChange = async (appointmentId: string, newStatus: Appointment['status']) => {
        if (!firestore) return;
        const appointmentRef = doc(firestore, 'appointments', appointmentId);
        
        updateDoc(appointmentRef, { status: newStatus }).then(() => {
            toast({
                title: "Appointment Updated",
                description: `The appointment has been ${newStatus}.`
            });
        }).catch(async (serverError: any) => {
            if (serverError.code === 'permission-denied') {
                const permissionError = new FirestorePermissionError({
                    path: appointmentRef.path,
                    operation: 'update',
                    requestResourceData: { status: newStatus },
                });
                errorEmitter.emit('permission-error', permissionError);
            }
        });
    };

    const isLoading = !user || profileLoading || providerProfileLoading;
    const isProvider = userProfile?.role === 'provider';

    const pendingAppointments = useMemo(() => appointments?.filter(a => a.status === 'pending') || [], [appointments]);
    const upcomingAppointments = useMemo(() => appointments?.filter(a => a.status === 'accepted') || [], [appointments]);
    const completedAppointments = useMemo(() => appointments?.filter(a => ['completed', 'declined', 'canceled'].includes(a.status)) || [], [appointments]);

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center bg-background p-4">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Verifying provider access...</p>
            </div>
        );
    }
    
    if (!isProvider) {
         return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center bg-background p-4 text-center">
                <Alert variant="destructive" className="max-w-md">
                    <ShieldOff className="h-4 w-4" />
                    <AlertTitle>Access Denied</AlertTitle>
                    <AlertDescription>
                       You do not have the necessary permissions to view this page. This area is for registered healthcare providers only.
                    </AlertDescription>
                </Alert>
                 <Button asChild variant="outline" className="mt-6">
                    <Link href="/dashboard">
                        <ArrowLeft className="mr-2" />
                        Back to Dashboard
                    </Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-12 px-4">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-bold tracking-tighter font-headline text-primary">Provider Dashboard</h1>
                    <p className="text-muted-foreground text-lg">Your command center for high-efficiency patient care.</p>
                </div>
                {providerProfile?.subscription && (
                    <div className="flex items-center gap-3 bg-primary/10 p-3 rounded-xl border border-primary/20">
                        <Sparkles className="text-primary w-5 h-5" />
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-primary">Active Tier</p>
                            <p className="text-sm font-bold">{providerProfile.subscription.plan}</p>
                        </div>
                        <Badge variant="secondary" className="bg-green-500/20 text-green-700 border-green-500/20 capitalize">{providerProfile.subscription.status}</Badge>
                    </div>
                )}
            </header>

            <Tabs defaultValue="appointments">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="appointments">Appointments</TabsTrigger>
                    <TabsTrigger value="profile">Manage Profile</TabsTrigger>
                    <TabsTrigger value="billing">Billing & Benefits</TabsTrigger>
                </TabsList>
                
                <TabsContent value="appointments" className="mt-6">
                     <Card className="bg-card/80 backdrop-blur-sm">
                        <CardHeader>
                            <CardTitle>Appointments Command Center</CardTitle>
                            <CardDescription>View and manage your scheduled consultations in real-time.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <Tabs defaultValue="pending">
                                <TabsList className="grid w-full grid-cols-3">
                                    <TabsTrigger value="pending">Pending ({pendingAppointments.length})</TabsTrigger>
                                    <TabsTrigger value="upcoming">Upcoming ({upcomingAppointments.length})</TabsTrigger>
                                    <TabsTrigger value="completed">History ({completedAppointments.length})</TabsTrigger>
                                </TabsList>
                                <div className="mt-6 space-y-4">
                                    {appointmentsLoading ? (
                                        <>
                                            <Skeleton className="h-32 w-full" />
                                            <Skeleton className="h-32 w-full" />
                                        </>
                                    ) : (
                                        <>
                                             <TabsContent value="pending">
                                                {pendingAppointments.length > 0 ? pendingAppointments.map(apt => <AppointmentCard key={apt.id} appointment={apt} onStatusChange={handleStatusChange} />) : <p className="text-center py-8 text-muted-foreground">No pending appointments.</p>}
                                             </TabsContent>
                                             <TabsContent value="upcoming">
                                                {upcomingAppointments.length > 0 ? upcomingAppointments.map(apt => <AppointmentCard key={apt.id} appointment={apt} onStatusChange={handleStatusChange} />) : <p className="text-center py-8 text-muted-foreground">No upcoming appointments.</p>}
                                             </TabsContent>
                                             <TabsContent value="completed">
                                                {completedAppointments.length > 0 ? completedAppointments.map(apt => <AppointmentCard key={apt.id} appointment={apt} onStatusChange={handleStatusChange} />) : <p className="text-center py-8 text-muted-foreground">No past appointments.</p>}
                                             </TabsContent>
                                        </>
                                    )}
                                </div>
                            </Tabs>
                        </CardContent>
                    </Card>
                </TabsContent>
                
                <TabsContent value="profile" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Edit Your Public Profile</CardTitle>
                            <CardDescription>This information will be visible to patients on the platform.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {providerProfileLoading ? <Skeleton className="h-96 w-full" /> : <ProfileEditor providerId={user.uid} providerProfile={providerProfile} />}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="billing" className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><CreditCard /> Monthly Subscription Plans</CardTitle>
                                    <CardDescription>Simple, predictable pricing for your practice.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className={cn("p-5 border rounded-2xl relative transition-all flex flex-col", providerProfile?.subscription?.plan === 'MatiePro' ? 'border-primary bg-primary/5 shadow-inner' : 'bg-secondary/10')}>
                                            {providerProfile?.subscription?.plan === 'MatiePro' && <Badge className="absolute -top-2 -right-2 bg-primary text-white">ACTIVE</Badge>}
                                            <div className="flex items-center gap-2 mb-1">
                                                <User className="text-primary w-5 h-5" />
                                                <h4 className="font-bold text-lg">MatiePro</h4>
                                            </div>
                                            <p className="text-2xl font-bold mb-4">R 599 <span className="text-xs text-muted-foreground font-normal">/ month</span></p>
                                            <div className="space-y-3 mb-6 flex-grow">
                                                <p className="text-xs font-bold uppercase text-primary tracking-widest">Benefits:</p>
                                                <ul className="text-sm space-y-2 text-muted-foreground">
                                                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> <span><strong>0% Consultation Fees</strong> (Keep all your earnings)</span></li>
                                                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> <span><strong>Instant Availability</strong> Toggle</span></li>
                                                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> <span>Verified Expert Badge</span></li>
                                                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> <span>Secure HD Video Rooms</span></li>
                                                </ul>
                                            </div>
                                            <Button variant={providerProfile?.subscription?.plan === 'MatiePro' ? "outline" : "default"} className="w-full mt-auto" disabled={providerProfile?.subscription?.plan === 'MatiePro'}>
                                                {providerProfile?.subscription?.plan === 'MatiePro' ? 'Current Plan' : 'Choose MatiePro'}
                                            </Button>
                                        </div>
                                        <div className={cn("p-5 border-2 rounded-2xl relative transition-all flex flex-col", providerProfile?.subscription?.plan === 'MatieClinic' ? 'border-amber-500 bg-amber-500/5 shadow-lg' : 'bg-secondary/10')}>
                                            {providerProfile?.subscription?.plan === 'MatieClinic' && <Badge className="absolute -top-2 -right-2 bg-amber-500 text-white">ACTIVE</Badge>}
                                            <div className="flex items-center gap-2 mb-1">
                                                <Building2 className="text-amber-500 w-5 h-5" />
                                                <h4 className="font-bold text-lg">MatieClinic</h4>
                                            </div>
                                            <p className="text-2xl font-bold mb-4">R 2,499 <span className="text-xs text-muted-foreground font-normal">/ month</span></p>
                                            <div className="space-y-3 mb-6 flex-grow">
                                                <p className="text-xs font-bold uppercase text-amber-600 tracking-widest">Everything in Pro, plus:</p>
                                                <ul className="text-sm space-y-2">
                                                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" /> <span><strong>Up to 5 Practitioners</strong> included</span></li>
                                                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" /> <span><strong>Shared Patient Records</strong> for team care</span></li>
                                                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" /> <span><strong>Priority Search Placement</strong></span></li>
                                                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" /> <span>Advanced Practice Analytics</span></li>
                                                </ul>
                                            </div>
                                            <Button className={cn("w-full shadow-lg mt-auto", providerProfile?.subscription?.plan === 'MatieClinic' ? "bg-amber-500 hover:bg-amber-600" : "bg-primary")} disabled={providerProfile?.subscription?.plan === 'MatieClinic'}>
                                                {providerProfile?.subscription?.plan === 'MatieClinic' ? 'Current Plan' : 'Upgrade to Clinic'}
                                            </Button>
                                        </div>
                                    </div>
                                    
                                    <Card className="border-dashed border-2 bg-muted/20">
                                        <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 bg-primary/10 rounded-full"><Globe className="w-6 h-6 text-primary" /></div>
                                                <div>
                                                    <h4 className="font-bold text-lg text-primary">MatieEnterprise</h4>
                                                    <p className="text-sm text-muted-foreground">Custom solutions for hospitals and large medical networks. Unlimited practitioners and dedicated support.</p>
                                                </div>
                                            </div>
                                            <Button variant="outline">Contact Sales</Button>
                                        </CardContent>
                                    </Card>
                                </CardContent>
                            </Card>

                            <Card className="border-green-500/20 bg-green-500/5">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400"><Handshake /> 0% Commission Guarantee</CardTitle>
                                    <CardDescription>Our flat-fee model ensures you grow your practice without being penalized. You keep 100% of your earnings.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex justify-between items-center p-3 bg-background rounded-lg border border-green-500/20">
                                        <span className="text-sm font-medium">Marketplace Commission</span>
                                        <span className="font-bold text-green-600">0.00%</span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-background rounded-lg border border-green-500/20">
                                        <span className="text-sm font-medium">Net Earnings Retention</span>
                                        <span className="font-bold text-green-600">100%</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-6">
                            <Card className="bg-primary text-primary-foreground shadow-xl overflow-hidden relative">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <TrendingUp className="w-24 h-24" />
                                </div>
                                <CardHeader className="relative z-10">
                                    <CardTitle className="flex items-center gap-2"><Zap className="fill-current"/> Profit Growth Engine</CardTitle>
                                    <CardDescription className="text-primary-foreground/80">How your flat-fee model maximizes ROI.</CardDescription>
                                </CardHeader>
                                <CardContent className="relative z-10 space-y-4 text-sm">
                                    <div className="p-3 bg-white/10 rounded-lg border border-white/20">
                                        <div className="flex justify-between items-end mb-1">
                                            <span className="text-xs font-bold uppercase">Estimated ROI</span>
                                            <span className="text-xl font-bold">12.5x</span>
                                        </div>
                                        <p className="text-[10px] opacity-80">Based on 15 consultations per month at R500 each.</p>
                                    </div>
                                    <div>
                                        <p className="font-bold underline mb-1">Pure Profit Model</p>
                                        <p className="opacity-90">Unlike platforms that take 20% (R100 per R500 call), your cost per call decreases as your volume increases. At 20 calls, your effective platform cost is just R30.</p>
                                    </div>
                                    <div>
                                        <p className="font-bold underline mb-1">Institutional Trust</p>
                                        <p className="opacity-90">Our "Verified" status increases booking rates by an average of 40% among first-time patients.</p>
                                    </div>
                                    <Button variant="secondary" className="w-full font-bold group">
                                        View Performance <ArrowUpRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card className="bg-muted/50">
                                <CardHeader>
                                    <CardTitle className="text-sm font-bold flex items-center gap-2"><CreditCard className="w-4 h-4 text-primary" /> Billing FAQ</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                                    <p><strong>Can I change plans?</strong> Yes, you can upgrade or downgrade at any time. Changes take effect on your next billing cycle.</p>
                                    <p><strong>Are there hidden fees?</strong> No. Your monthly subscription covers everything. There are no per-call or per-patient charges.</p>
                                    <p><strong>How do I get paid?</strong> Patients pay you directly through your chosen gateway. We never touch your consultation revenue.</p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default dynamic(() => Promise.resolve(ProviderDashboardPage), { ssr: false });
