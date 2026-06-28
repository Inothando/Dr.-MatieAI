"use client";

import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { FirestorePermissionError } from "@/firebase/errors";
import { errorEmitter } from "@/firebase/error-emitter";
import { ProviderProfileSchema, type ProviderProfile } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Plus, Loader2, ImageIcon, Upload, Circle } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../ui/card";

export function ProfileEditor({ providerId, providerProfile }: { providerId: string, providerProfile: ProviderProfile | null }) {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(providerProfile?.profileImageUrl || null);
    
    const form = useForm<ProviderProfile>({
        resolver: zodResolver(ProviderProfileSchema),
        defaultValues: {
            name: "",
            category: "",
            country: "",
            city: "",
            organization: "",
            bio: { short: "", long: "" },
            qualifications: [],
            languages: [],
            consultationTypes: [],
            isAvailableNow: false,
            ...providerProfile, // Spread the fetched profile to override defaults
        },
    });
    
    const { fields: qualifications, append: appendQualification, remove: removeQualification } = useFieldArray({ control: form.control, name: "qualifications" });
    const { fields: languages, append: appendLanguage, remove: removeLanguage } = useFieldArray({ control: form.control, name: "languages" });

    useEffect(() => {
        if (providerProfile) {
            form.reset({
                ...providerProfile,
                qualifications: providerProfile.qualifications || [],
                languages: providerProfile.languages || [],
                consultationTypes: providerProfile.consultationTypes || [],
            });
            setImagePreview(providerProfile.profileImageUrl || null);
        }
    }, [providerProfile, form.reset]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
                toast({ title: "Image ready", description: "Save profile to apply changes." });
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleAvailabilityToggle = async (isAvailable: boolean) => {
        if (!firestore) return;
        
        const profileRef = doc(firestore, `providerProfiles/${providerId}`);
        const updateData = { isAvailableNow: isAvailable, updatedAt: serverTimestamp() };

        try {
            await setDoc(profileRef, updateData, { merge: true });
            form.setValue('isAvailableNow', isAvailable);
            toast({
                title: `You are now ${isAvailable ? 'Online' : 'Offline'}`,
                description: isAvailable ? 'Patients can see you for on-demand consultations.' : 'You will not appear for on-demand calls.',
            });
        } catch (serverError: any) {
             const permissionError = new FirestorePermissionError({
                path: profileRef.path,
                operation: 'update',
                requestResourceData: updateData,
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({ variant: 'destructive', title: 'Update Failed', description: 'Could not update your availability status.' });
        }
    }


    const onSubmit = async (data: ProviderProfile) => {
        if (!firestore) return;
        setIsSubmitting(true);
        
        const profileRef = doc(firestore, `providerProfiles/${providerId}`);
        
        const updatedData = {
            ...data,
            profileImageUrl: imagePreview,
            updatedAt: serverTimestamp(),
        };

        try {
            await setDoc(profileRef, updatedData, { merge: true });
            toast({ title: "Profile Updated", description: "Your public profile has been saved." });
        } catch (serverError: any) {
            const permissionError = new FirestorePermissionError({
                path: profileRef.path,
                operation: 'update',
                requestResourceData: updatedData,
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({ variant: 'destructive', title: 'Update Failed', description: 'Could not save your profile.' });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Availability Toggle */}
            <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                <CardHeader>
                    <CardTitle>Instant Availability</CardTitle>
                    <CardDescription>Go online to accept on-demand consultations from patients right now.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center space-x-4 rounded-lg border p-4 bg-background">
                         <div className="flex items-center space-x-2">
                             <Controller
                                control={form.control}
                                name="isAvailableNow"
                                render={({ field }) => (
                                   <Switch
                                        id="availability-switch"
                                        checked={field.value}
                                        onCheckedChange={(checked) => {
                                            field.onChange(checked);
                                            handleAvailabilityToggle(checked);
                                        }}
                                    />
                                )}
                            />
                            <Label htmlFor="availability-switch" className="flex flex-col">
                                <span>{form.watch('isAvailableNow') ? "You are currently ONLINE" : "You are currently OFFLINE"}</span>
                                <span className="text-xs text-muted-foreground">{form.watch('isAvailableNow') ? "Visible to patients for immediate calls." : "Not visible for immediate calls."}</span>
                            </Label>
                        </div>
                    </div>
                </CardContent>
            </Card>


            {/* Personal and Professional Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" {...form.register("name")} />
                    {form.formState.errors.name && <p className="text-destructive text-sm">{form.formState.errors.name.message}</p>}
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="organization">Organization / Hospital</Label>
                    <Input id="organization" {...form.register("organization")} placeholder="e.g., Groote Schuur Hospital"/>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="category">Specialty / Category</Label>
                    <Input id="category" {...form.register("category")} placeholder="e.g., Cardiologist"/>
                     {form.formState.errors.category && <p className="text-destructive text-sm">{form.formState.errors.category.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input id="country" {...form.register("country")} placeholder="e.g., South Africa"/>
                     {form.formState.errors.country && <p className="text-destructive text-sm">{form.formState.errors.country.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input id="city" {...form.register("city")} placeholder="e.g., Cape Town"/>
                </div>
                 <div className="space-y-2">
                    <Label>Profile Picture</Label>
                    <div className="flex items-center gap-4">
                        <div className="relative w-24 h-24 rounded-lg border flex items-center justify-center bg-secondary/50 overflow-hidden">
                            {imagePreview ? (
                                <Image src={imagePreview} alt="Profile preview" layout="fill" objectFit="cover" />
                            ) : (
                                <ImageIcon className="w-10 h-10 text-muted-foreground" />
                            )}
                        </div>
                         <Button type="button" variant="outline" asChild>
                           <label htmlFor="picture-upload" className="cursor-pointer">
                                <Upload className="mr-2"/> Upload
                                <input id="picture-upload" type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
                           </label>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Biography */}
            <div className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="bio.short">Short Bio</Label>
                    <Input id="bio.short" {...form.register("bio.short")} maxLength={100} placeholder="A short one-liner for profile cards." />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="bio.long">Full Biography</Label>
                    <Textarea id="bio.long" {...form.register("bio.long")} rows={5} placeholder="Share your professional background, philosophy, and experience." />
                </div>
            </div>

            {/* Dynamic Fields: Qualifications and Languages */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-4">
                    <Label>Qualifications</Label>
                    {qualifications.map((field, index) => (
                        <div key={field.id} className="flex items-center gap-2">
                            <Input {...form.register(`qualifications.${index}` as const)} placeholder="e.g., MBChB, University of Cape Town" />
                            <Button type="button" variant="ghost" size="icon" onClick={() => removeQualification(index)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={() => appendQualification("")}><Plus className="mr-2"/>Add Qualification</Button>
                </div>
                 <div className="space-y-4">
                    <Label>Languages Spoken</Label>
                    {languages.map((field, index) => (
                        <div key={field.id} className="flex items-center gap-2">
                            <Input {...form.register(`languages.${index}` as const)} placeholder="e.g., English" />
                            <Button type="button" variant="ghost" size="icon" onClick={() => removeLanguage(index)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={() => appendLanguage('')}><Plus className="mr-2"/>Add Language</Button>
                </div>
            </div>
            
             {/* Consultation Types */}
            <div className="space-y-4">
                <Label>Consultation Types Offered</Label>
                <div className="flex items-center gap-6">
                    {(["Virtual", "In-Person", "Home Visit"] as const).map((type) => (
                        <div key={type} className="flex items-center gap-2">
                            <Checkbox
                                id={`type-${type}`}
                                checked={form.watch('consultationTypes')?.includes(type)}
                                onCheckedChange={(checked) => {
                                    const currentTypes = form.getValues('consultationTypes') || [];
                                    const newTypes = checked
                                        ? [...currentTypes, type]
                                        : currentTypes.filter((t) => t !== type);
                                    form.setValue('consultationTypes', newTypes, { shouldValidate: true });
                                }}
                            />
                            <Label htmlFor={`type-${type}`}>{type}</Label>
                        </div>
                    ))}
                </div>
            </div>


            <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 animate-spin"/>} 
                Save Profile Changes
            </Button>
        </form>
    );
}
