
"use client";

import dynamic from 'next/dynamic';
import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogClose, DialogFooter } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, CheckCircle, Search, Video, Building, Globe, BriefcaseMedical, GraduationCap, Languages, Loader2, Circle, Users, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import Link from 'next/link';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth, useCollection, useFirestore } from '@/firebase';
import { addDoc, collection, serverTimestamp, query } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';
import type { ProviderProfile } from '@/lib/types';
import { suggestProvider } from '@/ai/flows/suggest-provider-flow';


const EasyBookingPage = () => {
  const { user } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [availabilityFilter, setAvailabilityFilter] = useState<string[]>([]);
  const [typeFilter, setTypeFilter] = useState("All");
  const [countryFilter, setCountryFilter] = useState("All");

  const [isBooking, setIsBooking] = useState(false);
  const [bookingConfirmation, setBookingConfirmation] = useState<{ videoCallId: string, providerName: string } | null>(null);
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] = useState(false);

  const [symptomInput, setSymptomInput] = useState("");
  const [isSuggesting, setIsSuggesting] = useState(false);


  const providerProfilesCollection = useMemo(() => firestore ? collection(firestore, 'providerProfiles') : null, [firestore]);
  const { data: allProfessionals, loading: professionalsLoading } = useCollection<ProviderProfile>(providerProfilesCollection);

  const availableNowProfessionals = useMemo(() => {
    if (!allProfessionals) return [];
    return allProfessionals.filter(prof => prof.isAvailableNow);
  }, [allProfessionals]);

  const filteredProfessionals = useMemo(() => {
    if (!allProfessionals) return [];
    return allProfessionals.filter(prof => {
      const p = prof as any;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
      
      const availabilityString = Array.isArray(p.consultationTypes) ? p.consultationTypes.join(' ') : '';
      const matchesAvailability = availabilityFilter.length === 0 || availabilityFilter.every(avail => availabilityString.includes(avail));
      
      const matchesType = typeFilter === "All" || (p.type && p.type === typeFilter); 
      const matchesCountry = countryFilter === "All" || p.country === countryFilter;
      
      return matchesSearch && matchesCategory && matchesAvailability && matchesType && matchesCountry;
    });
  }, [allProfessionals, searchQuery, selectedCategory, availabilityFilter, typeFilter, countryFilter]);
  
  const allCategories = useMemo(() => {
    if (!allProfessionals) return [];
    const categories = ["All Categories", ...Array.from(new Set(allProfessionals.map(p => (p as any).category))).sort()];
    // Ensure the suggested category is always in the list
    if (selectedCategory !== 'All' && !categories.includes(selectedCategory)) {
        categories.push(selectedCategory);
    }
    return categories;
  }, [allProfessionals, selectedCategory]);

  const allCountries = useMemo(() => {
      if (!allProfessionals) return [];
      return ["All Countries", ...Array.from(new Set(allProfessionals.map(p => (p as any).country))).sort()]
  }, [allProfessionals]);

  const handleAvailabilityChange = (value: string) => {
    setAvailabilityFilter(prev => 
      prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]
    );
  };

  const handleSuggestProvider = async () => {
      if (!symptomInput.trim()) return;
      setIsSuggesting(true);
      try {
          const result = await suggestProvider({ symptom: symptomInput });
          setSelectedCategory(result.provider);
          toast({
              title: "Suggestion Received",
              description: `We suggest seeing a ${result.provider}. The list has been filtered for you.`
          })
      } catch (error) {
          console.error("Error suggesting provider:", error);
          toast({ variant: 'destructive', title: "Suggestion Failed", description: "Could not get an AI suggestion at this time."});
      } finally {
          setIsSuggesting(false);
      }
  };


  const handleBooking = async (e: React.FormEvent, profName: string, providerId: string) => {
    e.preventDefault();
    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'Not Logged In', description: 'Please log in to book an appointment.' });
      return;
    }
    
    setIsBooking(true);
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const videoCallId = crypto.randomUUID();
    const appointmentData = {
        userId: user.uid,
        userName: formData.get('fullName') as string,
        providerId: providerId,
        providerName: profName,
        appointmentType: formData.get('appointmentType') as string,
        preferredDate: date ? format(date, 'PPP') : 'Not specified',
        preferredTime: formData.get('timeSlot') as string,
        reason: formData.get('reason') as string,
        status: "pending",
        createdAt: serverTimestamp(),
        videoCallId: videoCallId,
    };

    const appointmentsCollection = collection(firestore, 'appointments');
    addDoc(appointmentsCollection, appointmentData)
        .then(() => {
            toast({ title: 'Booking Request Sent!', description: 'Your appointment request has been sent to the provider.' });
            setBookingConfirmation({ videoCallId, providerName: profName });
            setIsConfirmationDialogOpen(true);
        })
        .catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: appointmentsCollection.path,
                operation: 'create',
                requestResourceData: appointmentData,
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({ variant: 'destructive', title: 'Booking Failed', description: 'Could not save your appointment. Please try again.' });
        })
        .finally(() => {
            setIsBooking(false);
        });
  };

    const ProfessionalCard = ({ prof }: { prof: ProviderProfile }) => {
        const p = prof as any; // To handle potential missing fields gracefully
        return (
            <Dialog key={p.id}>
                <DialogTrigger asChild>
                <div className="break-inside-avoid cursor-pointer">
                    <Card className="bg-card/80 backdrop-blur-sm hover:border-primary/50 transition-all hover:shadow-lg overflow-hidden group relative rounded-lg ring-1 ring-black/5">
                        {p.isAvailableNow && (
                             <Badge variant="secondary" className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200 border-green-300">
                                <Circle className="w-2 h-2 fill-current text-current" />
                                Online Now
                            </Badge>
                        )}
                        <Image
                            src={p.profileImageUrl || `https://picsum.photos/seed/${p.name}/400/500`}
                            alt={`Image of ${p.name}`}
                            width={400}
                            height={500}
                            className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105"
                            data-ai-hint={`${p.category.split(' ')[0].toLowerCase()} doctor`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent transition-all"></div>
                        <div className="absolute bottom-0 left-0 p-4 text-white w-full">
                            <h4 className="font-semibold text-shadow-md">{p.name}</h4>
                            <p className="text-sm text-white/90 text-shadow-sm">{p.category}</p>
                             <div className="flex items-center gap-2 mt-2">
                                <Badge variant="outline" className="text-xs border-transparent bg-white/20 text-white backdrop-blur-sm">{p.type || 'N/A'}</Badge>
                                <Badge variant="outline" className="text-xs border-transparent bg-white/20 text-white backdrop-blur-sm flex items-center gap-1"><Globe className="w-3 h-3"/>{p.country}</Badge>
                            </div>
                        </div>
                    </Card>
                </div>
                </DialogTrigger>
                <DialogContent className="max-w-6xl p-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 max-h-[90vh]">
                        <div className="space-y-6 p-6 overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="text-2xl">{p.name}</DialogTitle>
                            <DialogDescription>{p.category}</DialogDescription>
                        </DialogHeader>
                        
                        <div className="space-y-4">
                            <Image 
                            src={p.profileImageUrl || `https://picsum.photos/seed/${p.name}/600/400`}
                            alt={`Profile of ${p.name}`}
                            width={600}
                            height={400}
                            className="rounded-lg object-cover w-full h-auto"
                            />
                            <p className="text-muted-foreground text-sm">
                            {p.bio?.long || `${p.name} is a highly-qualified professional in ${p.category}, dedicated to providing exceptional care.`}
                            </p>
                            <div className="space-y-3">
                                <h4 className="font-semibold text-base flex items-center gap-2"><BriefcaseMedical /> Details</h4>
                                <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="secondary" className="flex items-center gap-1.5">{p.type || 'N/A'} Sector</Badge>
                                <Badge variant="secondary" className="flex items-center gap-1.5"><Globe className="w-3 h-3"/> {p.country}</Badge>
                                {p.consultationTypes?.includes('Virtual') && <Badge className="flex items-center gap-1.5"><Video className="w-3 h-3"/> Virtual</Badge>}
                                {p.consultationTypes?.includes('In-Person') && <Badge className="flex items-center gap-1.5"><Building className="w-3 h-3"/> In-Person</Badge>}
                                </div>
                            </div>
                            <div className="space-y-2">
                            <h4 className="font-semibold text-base flex items-center gap-2"><GraduationCap /> Qualifications</h4>
                            <ul className="list-disc list-inside text-sm text-muted-foreground">
                                {p.qualifications && p.qualifications.length > 0 ? p.qualifications.map((q: string, i: number) => <li key={i}>{q}</li>) : <li>No qualifications listed.</li>}
                            </ul>
                            </div>
                            <div className="space-y-2">
                            <h4 className="font-semibold text-base flex items-center gap-2"><Languages /> Languages</h4>
                            <p className="text-sm text-muted-foreground">{p.languages?.join(', ') || 'English'}</p>
                            </div>
                        </div>
                        </div>
                        
                        <form onSubmit={(e) => handleBooking(e, p.name, p.id)} className="space-y-6 bg-secondary/50 p-6 rounded-r-lg overflow-y-auto">
                            <h3 className="text-xl font-bold">Book an Appointment</h3>
                            <div className="space-y-2">
                                <Label htmlFor="fullName">Full Name</Label>
                                <Input id="fullName" name="fullName" placeholder="Enter your full name" defaultValue={user?.displayName || ''} required />
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address</Label>
                                <Input id="email" name="email" placeholder="e.g. name@example.com" type="email" defaultValue={user?.email || ''} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="appointmentType">Appointment Type</Label>
                                    <Select name="appointmentType" required>
                                    <SelectTrigger id="appointmentType"><SelectValue placeholder="Select type" /></SelectTrigger>
                                    <SelectContent>
                                        {p.consultationTypes?.includes('Virtual') && <SelectItem value="Virtual">Virtual</SelectItem>}
                                        {p.consultationTypes?.includes('In-Person') && <SelectItem value="In-Person">In-Person</SelectItem>}
                                    </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Provider</Label>
                                    <Input value={p.name} disabled />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="preferredDate">Preferred Date</Label>
                                    <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                        id="preferredDate"
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-start text-left font-normal bg-background",
                                            !date && "text-muted-foreground"
                                        )}
                                        >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={date} onSelect={setDate} initialFocus /></PopoverContent>
                                    </Popover>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="timeSlot">Preferred Time</Label>
                                    <Select name="timeSlot" required>
                                    <SelectTrigger id="timeSlot"><SelectValue placeholder="Select a time slot" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="morning">Morning (9am - 12pm)</SelectItem>
                                        <SelectItem value="afternoon">Afternoon (1pm - 5pm)</SelectItem>
                                        <SelectItem value="evening">Evening (6pm - 8pm)</SelectItem>
                                    </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="reason">Reason for Visit (Optional)</Label>
                                <Textarea id="reason" name="reason" placeholder="Briefly describe the reason for your visit" />
                            </div>
                            
                            <Button type="submit" className="w-full" disabled={isBooking || !user}>
                                {isBooking ? <><Loader2 className="mr-2 animate-spin"/>Booking...</> : 'Confirm Booking'}
                            </Button>
                            {!user && <p className="text-xs text-center text-destructive">Please log in to book an appointment.</p>}
                        </form>
                    </div>
                </DialogContent>
            </Dialog>
        )
    };


  return (
    <>
      <div className="container mx-auto py-12 px-4">
        <div className="text-center space-y-4 mb-12">
          <CheckCircle className="w-16 h-16 mx-auto text-primary" />
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
            Easy Booking™
          </h1>
          <p className="text-muted-foreground md:text-xl">
            Find and book appointments with doctors quickly and securely.
          </p>
        </div>

        <div className="space-y-12">
            {/* AI Provider Suggestion */}
            <Card className="bg-primary/10 border-primary/20">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="text-primary"/> Not Sure Where to Start?
                    </CardTitle>
                    <CardDescription>
                        Describe your symptoms, and our AI will suggest the right type of specialist for you.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row gap-4">
                    <Input 
                        placeholder="e.g., 'I have a painful rash on my arm that won't go away...'" 
                        className="flex-1"
                        value={symptomInput}
                        onChange={(e) => setSymptomInput(e.target.value)}
                    />
                    <Button onClick={handleSuggestProvider} disabled={isSuggesting || !symptomInput.trim()}>
                        {isSuggesting && <Loader2 className="mr-2 animate-spin" />}
                        Get Suggestion
                    </Button>
                </CardContent>
            </Card>

            {/* Available Now Section */}
            {professionalsLoading || availableNowProfessionals.length > 0 ? (
                 <div className="space-y-6">
                    <div className="flex items-center gap-3">
                         <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                            <Users className="text-primary"/> Available Now
                        </h2>
                        <Badge variant="secondary" className="flex items-center gap-1.5 bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200 border-green-300">
                           <Circle className="w-2 h-2 fill-current text-current" />
                            Online
                        </Badge>
                    </div>
                    {professionalsLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-96 w-full"/>)}
                        </div>
                    ) : (
                        <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
                            {availableNowProfessionals.map(prof => <ProfessionalCard key={prof.id} prof={prof} />)}
                        </div>
                    )}
                 </div>
            ) : null}

            {/* Search and Filters */}
            <div className="p-6 bg-card/80 backdrop-blur-sm rounded-lg border space-y-6">
                <h2 className="text-2xl font-bold tracking-tight">Browse All Providers</h2>
                <div className="space-y-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input id="searchBar" placeholder="Search by name, specialty, or concern..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="space-y-2">
                        <Label>Category</Label>
                        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                            <SelectTrigger id="filterCategory"><SelectValue placeholder="All Categories" /></SelectTrigger>
                            <SelectContent className="max-h-60">
                            {allCategories.map(cat => <SelectItem key={cat} value={cat === 'All Categories' ? 'All' : cat}>{cat}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Country</Label>
                        <Select value={countryFilter} onValueChange={setCountryFilter}>
                            <SelectTrigger id="countryFilter"><SelectValue placeholder="All Countries" /></SelectTrigger>
                            <SelectContent>
                            {allCountries.map(country => <SelectItem key={country} value={country === 'All Countries' ? 'All' : country}>{country}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Sector</Label>
                        <RadioGroup value={typeFilter} onValueChange={setTypeFilter} className="flex items-center space-x-4 pt-2">
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="All" id="type-all" />
                                <Label htmlFor="type-all">All</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Public" id="type-public" />
                                <Label htmlFor="type-public">Public</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Private" id="type-private" />
                                <Label htmlFor="type-private">Private</Label>
                            </div>
                        </RadioGroup>
                    </div>
                    <div className="space-y-2">
                        <Label>Consultation Type</Label>
                        <div className="flex items-center space-x-4 pt-2">
                            <div className="flex items-center space-x-2">
                                <Checkbox id="avail-virtual" checked={availabilityFilter.includes('Virtual')} onCheckedChange={() => handleAvailabilityChange('Virtual')} />
                                <Label htmlFor="avail-virtual" className="flex items-center gap-1.5"><Video className="w-4 h-4"/>Virtual</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Checkbox id="avail-inperson" checked={availabilityFilter.includes('In-Person')} onCheckedChange={() => handleAvailabilityChange('In-Person')} />
                                <Label htmlFor="avail-inperson" className="flex items-center gap-1.5"><Building className="w-4 h-4"/>In-Person</Label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Masonry Grid for All Providers */}
            {professionalsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 8 }).map((_, index) => (
                        <Skeleton key={index} className="w-full h-96" />
                    ))}
                </div>
            ) : (
                filteredProfessionals.length > 0 ? (
                    <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
                        {filteredProfessionals.map(prof => <ProfessionalCard key={prof.id} prof={prof}/>)}
                    </div>
                ) : (
                    <div className="text-center py-16 text-muted-foreground">
                        <p>No providers match your current filters.</p>
                    </div>
                )
            )}
        </div>
      </div>
      
       <Dialog open={isConfirmationDialogOpen} onOpenChange={setIsConfirmationDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><CheckCircle className="text-green-500"/> Booking Successful!</DialogTitle>
            <DialogDescription>
              Your appointment request has been sent to {bookingConfirmation?.providerName}. You will be notified when they accept.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 text-center">
             <Button asChild size="lg" variant="outline">
                <Link href={`/dashboard`}>Go to my Dashboard</Link>
            </Button>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default dynamic(() => Promise.resolve(EasyBookingPage), { ssr: false });

    