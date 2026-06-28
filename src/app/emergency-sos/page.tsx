
"use client";

import dynamic from 'next/dynamic';
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Siren, Phone, Shield, LifeBuoy, ChevronRight, UserPlus, Send, AlertTriangle, X, Trash2 } from "lucide-react";
import { useAuth, useCollection, useFirestore } from "@/firebase";
import { addDoc, collection, serverTimestamp, deleteDoc, doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import type { Post, EmergencyContact } from "@/lib/types";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


const emergencyContactsList = [
  { name: "Nationwide Emergency", number: "10177", tel: "10177", description: "General medical, fire, or police." },
  { name: "Police (SAPS)", number: "10111", tel: "10111", description: "Crime-related emergencies." },
  { name: "Ambulance / Fire", number: "10177", tel: "10177", description: "Medical and fire response." },
  { name: "GBV Command Centre", number: "0800 428 428", tel: "0800428428", description: "24/7 support for Gender-Based Violence." },
  { name: "SADAG Suicide Helpline", number: "0800 567 567", tel: "0800567567", description: "24/7 suicide crisis support." },
  { name: "National AIDS Helpline", number: "0800 012 322", tel: "0800012322", description: "Confidential HIV/AIDS information." },
];

const safetyGuides = [
  {
    title: "Signs of a Heart Attack",
    content: "Chest discomfort (pressure, squeezing, fullness or pain), discomfort in other areas of the upper body (arms, back, neck, jaw or stomach), shortness of breath, cold sweat, nausea or lightheadedness."
  },
  {
    title: "What to Do for a Seizure",
    content: "1. Stay calm and stay with the person. 2. Keep them safe by moving harmful objects away. 3. Turn them onto their side if they have collapsed. 4. Cushion their head. 5. Do NOT put anything in their mouth. 6. Time the seizure. Call an ambulance if it lasts over 5 minutes."
  },
  {
    title: "Recognizing a Stroke (F.A.S.T.)",
    content: "**F - Face Drooping:** Does one side of the face droop or is it numb? Ask the person to smile. \n**A - Arm Weakness:** Is one arm weak or numb? Ask the person to raise both arms. \n**S - Speech Difficulty:** Is speech slurred? Are they unable to speak or hard to to understand? \n**T - Time to call for help:** If you see any of these signs, call emergency services immediately."
  },
  {
    title: "Getting Help for Gender-Based Violence (GBV)",
    content: "If you or someone you know is experiencing GBV, you are not alone and help is available. \n1. **Reach Out:** Call the GBV Command Centre at 0800 428 428. It's a 24/7, free-of-charge helpline. \n2. **Find a Safe Place:** If you are in immediate danger, try to get to a safe place. This could be a friend's house, a family member's home, or a police station. \n3. **Preserve Evidence:** If you have been physically or sexually assaulted, try not to wash or change your clothes before seeking medical help. This can help preserve evidence. \n4. **Seek Medical Attention:** Go to the nearest healthcare facility or Thuthuzela Care Centre for medical assistance and a forensic examination. \n5. **Report to the Police:** You can report the incident at any police station. They are required to help you. \nRemember, your safety is the priority. These services are confidential and are there to support you."
  },
  {
    title: "Finding Safe Abortion Care",
    content: "In South Africa, abortion is legal and you have the right to a safe and legal procedure. Avoid illegal or 'backstreet' providers as they can cause serious harm or death. \n1. **Know the Law:** The Choice on Termination of Pregnancy Act allows for abortion on request up to 12 weeks of pregnancy. Between 13 and 20 weeks, it is available under specific conditions. \n2. **Find a Legal Provider:** You can get a safe abortion at designated government hospitals, public clinics, and accredited private clinics (like those run by Marie Stopes or Bpas). \n3. **What to Expect:** A legal procedure is performed by a qualified healthcare provider in a safe, clean environment. They will explain the process and provide counseling. \n4. **Free Services:** Abortions are free at government facilities. \n5. **Confidentiality:** Your decision is confidential. You do not need consent from a partner or parent if you are old enough to consent to medical treatment. \nFor more information and to find a provider, you can contact Marie Stopes South Africa or search for a designated public facility in your area."
  }
];

const EmergencySOSPage = () => {
    const [isAlerting, setIsAlerting] = useState(false);
    const [isSosDialogOpen, setIsSosDialogOpen] = useState(false);
    const [isContactsDialogOpen, setIsContactsDialogOpen] = useState(false);
    const [newContactName, setNewContactName] = useState("");
    const [newContactPhone, setNewContactPhone] = useState("");
    const [newContactEmail, setNewContactEmail] = useState("");

    const { user } = useAuth();
    const firestore = useFirestore();
    const { toast } = useToast();

    const emergencyContactsCollection = useMemo(() => {
        if (!user || !firestore) return null;
        return collection(firestore, `users/${user.uid}/emergencyContacts`);
    }, [user, firestore]);

    const { data: emergencyContacts, loading: contactsLoading } = useCollection<EmergencyContact>(emergencyContactsCollection);
    
    const handleAddContact = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!emergencyContactsCollection || !newContactName || !newContactPhone) {
            
            return;
        }

        const newContactData = {
            name: newContactName,
            phone: newContactPhone,
            email: newContactEmail || null,
        };

        addDoc(emergencyContactsCollection, newContactData)
            .then(() => {
                toast({ title: "Contact Added!", description: `${newContactName} has been added to your emergency contacts.` });
                setNewContactName("");
                setNewContactPhone("");
                setNewContactEmail("");
                setIsContactsDialogOpen(false); 
            })
            .catch(async (serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: emergencyContactsCollection.path,
                    operation: 'create',
                    requestResourceData: newContactData,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };
    
    const handleDeleteContact = async (contactId: string) => {
        if (!firestore || !user) return;
        const docRef = doc(firestore, `users/${user.uid}/emergencyContacts`, contactId);

        deleteDoc(docRef)
            .then(() => {
                toast({ title: "Contact Removed" });
            })
            .catch(async (serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: docRef.path,
                    operation: 'delete',
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };


    const handleSendSOS = async () => {
        setIsAlerting(true);

        if (!user || !firestore) {
            setIsAlerting(false);
            setIsSosDialogOpen(false);
            return;
        }

        let locationData = null;
        try {
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 5000 });
            });
            locationData = { 
                lat: position.coords.latitude, 
                lng: position.coords.longitude,
                name: "Emergency Location" 
            };
        } catch (error) {
            // Geolocation error is intentionally not shown to the user for presentation.
        }

        const sosMessage = `SOS! Emergency assistance needed for ${user.displayName || 'a user'}.`;
        const newPost: Omit<Post, 'id' | 'createdAt'> = {
            authorId: user.uid,
            authorName: user.displayName || "Anonymous",
            authorAvatar: user.photoURL || "",
            text: `${sosMessage} ${locationData ? `Last known location is available.` : ''}`,
            shortLabel: "EMERGENCY SOS",
            postTypeLabel: "EMERGENCY",
            isEmergency: true,
            isPublic: true,
            location: locationData,
            feeling: '🆘 In danger',
            media: [],
            tags: ['#emergency', '#sos'],
            mentions: [],
            reactions: {},
            commentCount: 0,
        };

        const postCollection = collection(firestore, "posts");
        addDoc(postCollection, {
            ...newPost,
            createdAt: serverTimestamp(),
        })
        .then(() => {
            toast({ title: "SOS Alert Sent!", description: "A public post has been made on Health Buddies." });
        })
        .catch(async (serverError) => {
             if (serverError.code === 'permission-denied') {
                const permissionError = new FirestorePermissionError({
                    path: postCollection.path,
                    operation: 'create',
                    requestResourceData: newPost,
                });
                errorEmitter.emit('permission-error', permissionError);
            }
        })
        .finally(() => {
            setIsAlerting(false);
            setIsSosDialogOpen(false);
        });
    };


  return (
    <>
      <div className="container mx-auto max-w-4xl py-12 px-4">
        <div className="text-center space-y-4 mb-12">
          <Siren className="w-20 h-20 mx-auto text-red-500 animate-pulse" />
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline text-red-500">
            Emergency SOS Hub
          </h1>
          <p className="text-muted-foreground md:text-xl max-w-2xl mx-auto">
            Quickly send alerts, call for help, and access critical safety information.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: SOS Actions */}
          <div className="space-y-6">
             <Dialog open={isSosDialogOpen} onOpenChange={setIsSosDialogOpen}>
              <DialogTrigger asChild>
                <button className="w-full h-48 bg-red-600 text-white rounded-2xl flex flex-col items-center justify-center gap-4 transition-transform duration-300 hover:scale-105 shadow-2xl shadow-red-500/30 hover:bg-red-700">
                  <Siren className="w-16 h-16" />
                  <span className="text-2xl font-bold tracking-wider">TAP FOR SOS</span>
                  <span className="text-sm">Sends a Public Alert to the App</span>
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-2xl">
                    <AlertTriangle className="text-red-500" />
                    Confirm SOS Alert
                  </DialogTitle>
                </DialogHeader>
                <div className="py-4">
                  <p className="text-lg">You are about to send an <strong className="text-red-500">emergency alert</strong>.</p>
                  <ul className="list-disc pl-5 mt-4 space-y-2 text-muted-foreground">
                    <li>A <strong className="text-foreground">public post</strong> will be created on Health Buddies.</li>
                    <li>Your <strong className="text-foreground">current location</strong> will be shared in the post if available.</li>
                  </ul>
                  <Alert variant="destructive" className="mt-6">
                    <AlertTitle>Use for Genuine Emergencies Only</AlertTitle>
                    <AlertDescription>
                      Misusing this feature can divert resources from real emergencies.
                    </AlertDescription>
                  </Alert>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsSosDialogOpen(false)} disabled={isAlerting}>Cancel</Button>
                  <Button variant="destructive" onClick={handleSendSOS} disabled={isAlerting}>
                    {isAlerting ? 'Sending Alert...' : 'Yes, Send Alert'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><UserPlus /> Emergency Contacts</CardTitle>
                    <CardDescription>Add people to notify in an emergency.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     {contactsLoading ? (
                        <p className="text-muted-foreground">Loading contacts...</p>
                    ) : emergencyContacts && emergencyContacts.length > 0 ? (
                        emergencyContacts.map(contact => (
                            <div key={contact.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                                <div>
                                    <p className="font-semibold">{contact.name}</p>
                                    <p className="text-sm text-muted-foreground">{contact.phone}</p>
                                    {contact.email && <p className="text-xs text-muted-foreground">{contact.email}</p>}
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => handleDeleteContact(contact.id)}>
                                    <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                            </div>
                        ))
                    ) : (
                        <p className="text-muted-foreground p-3">You have no emergency contacts added.</p>
                    )}
                    
                    <Dialog open={isContactsDialogOpen} onOpenChange={setIsContactsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="w-full" disabled={!user}><UserPlus className="mr-2"/> Add Contact</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add New Emergency Contact</DialogTitle>
                          <DialogDescription>
                            This person can be contacted in an emergency.
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleAddContact} className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label htmlFor="contact-name">Name</Label>
                            <Input id="contact-name" value={newContactName} onChange={(e) => setNewContactName(e.target.value)} placeholder="Jane Doe" required />
                          </div>
                           <div className="grid gap-2">
                            <Label htmlFor="contact-phone">Phone Number</Label>
                            <Input 
                                id="contact-phone" 
                                type="tel" 
                                value={newContactPhone} 
                                onChange={(e) => setNewContactPhone(e.target.value)} 
                                placeholder="0821234567" 
                                required
                                pattern="0[0-9]{9}"
                                title="Please enter a valid 10-digit South African phone number starting with 0."
                            />
                            <p className="text-xs text-muted-foreground">Enter a 10-digit South African number (e.g., 0821234567).</p>
                          </div>
                           <div className="grid gap-2">
                            <Label htmlFor="contact-email">Email (Optional)</Label>
                            <Input id="contact-email" type="email" value={newContactEmail} onChange={(e) => setNewContactEmail(e.target.value)} placeholder="jane.doe@example.com" />
                          </div>
                          <DialogFooter>
                            <DialogClose asChild>
                              <Button type="button" variant="secondary">Cancel</Button>
                            </DialogClose>
                            <Button type="submit">Save Contact</Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                    </Dialog>
                </CardContent>
            </Card>
          </div>

          {/* Right Column: Resources */}
          <div className="space-y-6">
             <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Phone /> Call for Help</CardTitle>
                    <CardDescription>Direct lines to South African emergency services.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                    {emergencyContactsList.map(contact => (
                        <a href={`tel:${contact.tel}`} key={contact.name} className="flex items-center p-3 rounded-lg hover:bg-secondary transition-colors text-left w-full">
                            <div className="flex-grow">
                                <p className="font-semibold">{contact.name}</p>
                                <p className="text-xs text-muted-foreground">{contact.description}</p>
                            </div>
                            <div className="flex items-center gap-2 text-base font-semibold text-primary ml-4">
                                {contact.number}
                                <ChevronRight className="w-4 h-4" />
                            </div>
                        </a>
                    ))}
                </CardContent>
            </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                  <CardHeader>
                      <CardTitle className="flex items-center gap-2"><LifeBuoy /> Quick Safety Guides</CardTitle>
                      <CardDescription>Basic first aid information.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <ul className="space-y-2">
                          {safetyGuides.map((guide) => (
                              <li key={guide.title}>
                                 <Dialog>
                                    <DialogTrigger asChild>
                                      <button className="text-left w-full p-3 rounded-lg hover:bg-secondary flex justify-between items-center">
                                          <span>{guide.title}</span>
                                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                      </button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>{guide.title}</DialogTitle>
                                        </DialogHeader>
                                        <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-line py-4">
                                            {guide.content}
                                        </div>
                                    </DialogContent>
                                 </Dialog>
                              </li>
                          ))}
                      </ul>
                  </CardContent>
              </Card>
          </div>

        </div>
      </div>
    </>
  );
}

export default dynamic(() => Promise.resolve(EmergencySOSPage), { ssr: false });
