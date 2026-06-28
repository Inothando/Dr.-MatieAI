
"use client";

import dynamic from 'next/dynamic';
import { useForm, Controller, useFieldArray, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, FileText, PlusCircle, Trash2, User, Heart, AlertTriangle, Shield, Dna, Pill, Wheat, Loader2, Stethoscope, Activity, Syringe, Users2, Leaf, Brain, HeartPulse } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useFirestore } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const medicalProfileSchema = z.object({
  personalInfo: z.object({
    fullName: z.string().min(1, 'Full name is required.'),
    email: z.string().email('Invalid email address.'),
    phone: z.string().min(1, 'Phone number is required.'),
    dateOfBirth: z.date({ required_error: 'Date of birth is required.' }),
    gender: z.enum(['Male', 'Female', 'Other', 'Prefer not to say']),
    country: z.string().min(1, 'Country is required.'),
    province: z.string().min(1, 'Province is required.'),
  }),
  medicalAid: z.object({
    hasMedicalAid: z.enum(['yes', 'no']),
    medicalAidName: z.string().optional(),
    planType: z.string().optional(),
    memberNumber: z.string().optional(),
    mainMemberName: z.string().optional(),
  }),
  emergencyContacts: z.array(z.object({
    name: z.string().min(1, 'Contact name is required.'),
    relationship: z.string().min(1, 'Relationship is required.'),
    phone: z.string().min(1, 'Phone number is required.'),
    secondaryPhone: z.string().optional(),
  })).min(1, "Please add at least one emergency contact."),
  chronicIllnesses: z.array(z.object({
    name: z.string(),
    diagnosisYear: z.number().optional(),
    severity: z.enum(['Mild', 'Moderate', 'Severe']).optional(),
    isManaged: z.boolean().optional(),
    treatingDoctor: z.string().optional(),
  })).optional(),
  customIllnesses: z.string().optional(),
  medications: z.array(z.object({
    name: z.string().min(1, 'Medication name is required.'),
    dosage: z.string().optional(),
    frequency: z.string().optional(),
    prescribingDoctor: z.string().optional(),
  })).optional(),
  allergies: z.object({
    drugAllergies: z.string().optional(),
    foodAllergies: z.string().optional(),
    otherAllergies: z.string().optional(),
  }),
  pastSurgeries: z.array(z.object({
    name: z.string().min(1, 'Surgery name is required'),
    date: z.date({ required_error: "Surgery date is required." }),
    hospital: z.string().optional(),
    complications: z.string().optional(),
  })).optional(),
  vaccinations: z.array(z.string()).optional(),
  familyHistory: z.array(z.string()).optional(),
  lifestyle: z.object({
    smokingStatus: z.enum(['non-smoker', 'ex-smoker', 'current-smoker']).optional(),
    smokingFrequency: z.string().optional(),
    alcoholConsumption: z.enum(['never', 'rarely', 'socially', 'regularly']).optional(),
    activityLevel: z.enum(['sedentary', 'lightly-active', 'moderately-active', 'very-active']).optional(),
    dietType: z.string().optional(),
    sleepQuality: z.enum(['poor', 'moderate', 'good']).optional(),
  }).optional(),
  mentalHealth: z.object({
      anxietyLevel: z.enum(['low', 'moderate', 'high']).optional(),
      depressionLevel: z.enum(['low', 'moderate', 'high']).optional(),
      stressLevel: z.enum(['low', 'moderate', 'high']).optional(),
      pastDiagnosis: z.string().optional(),
  }).optional(),
  reproductiveHealth: z.object({
      pregnancyStatus: z.enum(['not-pregnant', 'pregnant', 'unsure']).optional(),
      contraceptionMethod: z.string().optional(),
      lastMenstrualPeriod: z.date().optional(),
      fertilityConcerns: z.string().optional(),
  }).optional(),
   disabilityNeeds: z.object({
      hearingImpairment: z.boolean().optional(),
      mobilityImpairment: z.boolean().optional(),
      visionImpairment: z.boolean().optional(),
      customNeeds: z.string().optional(),
  }).optional(),
});

type MedicalProfileForm = z.infer<typeof medicalProfileSchema>;

const chronicConditionsList = [ "Diabetes", "High Blood Pressure", "Asthma", "HIV", "Tuberculosis", "Epilepsy", "Thyroid Problems", "Kidney Disease", "Heart Disease", "Mental Health Disorders", "Cancer (Past/Present)" ];
const vaccinationList = [ "COVID-19", "Tetanus", "Flu", "Hepatitis B", "MMR (Measles, Mumps, Rubella)", "Polio", "Chickenpox" ];
const familyHistoryList = [ "Diabetes", "Heart Disease", "High Blood Pressure", "Cancer", "Stroke", "Genetic Disorders", "Mental Health Disorders" ];

const OnboardingPage = () => {
    const { user } = useAuth();
    const firestore = useFirestore();
    const router = useRouter();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const methods = useForm<MedicalProfileForm>({
        resolver: zodResolver(medicalProfileSchema),
        defaultValues: {
            personalInfo: {
                fullName: user?.displayName || '',
                email: user?.email || '',
                phone: '',
                country: 'South Africa',
                province: '',
            },
            medicalAid: { hasMedicalAid: 'no' },
            emergencyContacts: [{ name: '', relationship: '', phone: '', secondaryPhone: '' }],
            chronicIllnesses: [],
            medications: [],
            pastSurgeries: [],
            vaccinations: [],
            familyHistory: [],
            allergies: { drugAllergies: '', foodAllergies: '', otherAllergies: '' },
            lifestyle: {},
            mentalHealth: {},
            reproductiveHealth: {},
            disabilityNeeds: {},
        },
    });

    const { control, register, handleSubmit, formState: { errors }, watch, setValue } = methods;

    const { fields: emergencyContacts, append: appendEmergencyContact, remove: removeEmergencyContact } = useFieldArray({ control, name: "emergencyContacts" });
    const { fields: medications, append: appendMedication, remove: removeMedication } = useFieldArray({ control, name: "medications" });
    const { fields: surgeries, append: appendSurgery, remove: removeSurgery } = useFieldArray({ control, name: "pastSurgeries" });

    const selectedChronicIllnesses = watch('chronicIllnesses') || [];
    const watchHasMedicalAid = watch('medicalAid.hasMedicalAid');
    const watchSmokingStatus = watch('lifestyle.smokingStatus');

    const onSubmit = async (data: MedicalProfileForm) => {
        if (!user || !firestore) {
            toast({ variant: 'destructive', title: 'Not logged in', description: 'You must be logged in to save your profile.' });
            return;
        }
        setIsSubmitting(true);

        const timestamp = serverTimestamp();

        // Helper function for Firestore writes with error handling
        const saveDoc = async (collectionName: string, docId: string, data: any) => {
            const docRef = doc(firestore, collectionName, docId);
            try {
                await setDoc(docRef, { ...data, userId: docId, createdAt: timestamp, updatedAt: timestamp }, { merge: true });
            } catch (error: any) {
                const permissionError = new FirestorePermissionError({
                    path: docRef.path,
                    operation: 'write',
                    requestResourceData: data,
                });
                errorEmitter.emit('permission-error', permissionError);
                throw new Error(`Failed to save to ${collectionName}`);
            }
        };

        try {
            const promises = [
                saveDoc('medicalEssentials', user.uid, {
                    personalInfo: data.personalInfo,
                    medicalAid: data.medicalAid,
                    emergencyContacts: data.emergencyContacts,
                    allergies: data.allergies,
                }),
                saveDoc('medicalConditions', user.uid, {
                    chronicIllnesses: data.chronicIllnesses,
                    customIllnesses: data.customIllnesses,
                    familyHistory: data.familyHistory,
                }),
                saveDoc('medicalMedications', user.uid, { medications: data.medications }),
                saveDoc('medicalSurgeries', user.uid, { pastSurgeries: data.pastSurgeries }),
                saveDoc('medicalVaccines', user.uid, { vaccinations: data.vaccinations }),
                saveDoc('lifestyleProfiles', user.uid, data.lifestyle || {}),
                saveDoc('reproductiveHealth', user.uid, data.reproductiveHealth || {}),
                saveDoc('mentalHealth', user.uid, data.mentalHealth || {}),
                saveDoc('disabilityProfiles', user.uid, data.disabilityNeeds || {}),
            ];

            await Promise.all(promises);

            toast({ title: 'Profile Saved!', description: 'Your medical profile has been securely saved.' });
            router.push('/dashboard');
        } catch (error) {
            toast({ variant: 'destructive', title: 'Save Failed', description: 'Could not save all parts of your profile. Please try again.' });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    return (
        <div className="container mx-auto max-w-4xl py-12 px-4">
            <div className="text-center space-y-4 mb-12">
                <FileText className="w-16 h-16 mx-auto text-primary" />
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
                    Create Your Medical Profile
                </h1>
                <p className="text-muted-foreground md:text-xl max-w-2xl mx-auto">
                    This confidential information helps your healthcare provider deliver the best possible care.
                </p>
            </div>
            
            <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                 <Accordion type="multiple" defaultValue={['item-1']} className="w-full space-y-6">
                    {/* Personal Information */}
                    <AccordionItem value="item-1">
                        <AccordionTrigger className="text-xl font-semibold flex items-center gap-2"><User /> Personal Information</AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="fullName">Full Name</Label>
                                    <Input id="fullName" {...register('personalInfo.fullName')} />
                                    {errors.personalInfo?.fullName && <p className="text-destructive text-sm">{errors.personalInfo.fullName.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" {...register('personalInfo.email')} />
                                     {errors.personalInfo?.email && <p className="text-destructive text-sm">{errors.personalInfo.email.message}</p>}
                                </div>
                                 <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input id="phone" {...register('personalInfo.phone')} />
                                     {errors.personalInfo?.phone && <p className="text-destructive text-sm">{errors.personalInfo.phone.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                                     <Controller
                                        control={control}
                                        name="personalInfo.dateOfBirth"
                                        render={({ field }) => (
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button id="dateOfBirth" variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} captionLayout="dropdown-buttons" fromYear={1920} toYear={new Date().getFullYear()} initialFocus /></PopoverContent>
                                            </Popover>
                                        )}
                                    />
                                    {errors.personalInfo?.dateOfBirth && <p className="text-destructive text-sm">{errors.personalInfo.dateOfBirth.message}</p>}
                                </div>
                                 <div className="space-y-2">
                                    <Label>Gender</Label>
                                    <Controller control={control} name="personalInfo.gender" render={({ field }) => (
                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex items-center space-x-4 pt-2">
                                            {(['Male', 'Female', 'Other', 'Prefer not to say'] as const).map(g => (
                                                 <div className="flex items-center space-x-2" key={g}><RadioGroupItem value={g} id={`gender-${g}`} /><Label htmlFor={`gender-${g}`}>{g}</Label></div>
                                            ))}
                                        </RadioGroup>
                                    )}/>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="country">Country</Label>
                                    <Input id="country" {...register('personalInfo.country')} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="province">Province</Label>
                                    <Input id="province" {...register('personalInfo.province')} />
                                </div>
                            </div>
                        </AccordionContent>
                    </AccordionItem>

                    {/* Medical Aid */}
                    <AccordionItem value="item-2">
                        <AccordionTrigger className="text-xl font-semibold flex items-center gap-2"><Heart /> Medical Aid / Insurance</AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-6">
                            <Controller control={control} name="medicalAid.hasMedicalAid" render={({ field }) => (
                                <RadioGroup onValueChange={field.onChange} value={field.value} className="flex items-center space-x-4">
                                    <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="maid-no" /><Label htmlFor="maid-no">No</Label></div>
                                    <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="maid-yes" /><Label htmlFor="maid-yes">Yes</Label></div>
                                </RadioGroup>
                            )}/>
                             {watchHasMedicalAid === 'yes' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                                     <div className="space-y-2"><Label htmlFor="medicalAidName">Medical Aid Name</Label><Input id="medicalAidName" {...register('medicalAid.medicalAidName')} /></div>
                                     <div className="space-y-2"><Label htmlFor="planType">Plan Type</Label><Input id="planType" {...register('medicalAid.planType')} /></div>
                                     <div className="space-y-2"><Label htmlFor="memberNumber">Medical Aid Number</Label><Input id="memberNumber" {...register('medicalAid.memberNumber')} /></div>
                                     <div className="space-y-2"><Label htmlFor="mainMemberName">Main Member Name</Label><Input id="mainMemberName" {...register('medicalAid.mainMemberName')} /></div>
                                </div>
                            )}
                        </AccordionContent>
                    </AccordionItem>

                    {/* Emergency Contact */}
                    <AccordionItem value="item-3">
                        <AccordionTrigger className="text-xl font-semibold flex items-center gap-2"><AlertTriangle /> Emergency Contacts</AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-6">
                             {emergencyContacts.map((field, index) => (
                                 <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                                    {index > 0 && <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => removeEmergencyContact(index)}><Trash2 className="text-destructive w-4 h-4"/></Button>}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                         <div className="space-y-2"><Label htmlFor={`ec-name-${index}`}>Full Name</Label><Input id={`ec-name-${index}`} {...register(`emergencyContacts.${index}.name` as const)} /></div>
                                         <div className="space-y-2"><Label htmlFor={`ec-rel-${index}`}>Relationship</Label><Input id={`ec-rel-${index}`} {...register(`emergencyContacts.${index}.relationship` as const)} /></div>
                                         <div className="space-y-2"><Label htmlFor={`ec-phone-${index}`}>Phone Number</Label><Input id={`ec-phone-${index}`} {...register(`emergencyContacts.${index}.phone` as const)} /></div>
                                         <div className="space-y-2"><Label htmlFor={`ec-sec-phone-${index}`}>Secondary Phone (Optional)</Label><Input id={`ec-sec-phone-${index}`} {...register(`emergencyContacts.${index}.secondaryPhone` as const)} /></div>
                                    </div>
                                 </div>
                             ))}
                             <Button type="button" variant="outline" onClick={() => appendEmergencyContact({ name: '', relationship: '', phone: '', secondaryPhone: '' })}><PlusCircle className="mr-2"/>Add Another Contact</Button>
                             {errors.emergencyContacts && <p className="text-destructive text-sm">{errors.emergencyContacts.message}</p>}
                        </AccordionContent>
                    </AccordionItem>
                    
                    {/* Health History */}
                    <AccordionItem value="item-4">
                        <AccordionTrigger className="text-xl font-semibold flex items-center gap-2"><Shield /> Health History</AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-8">
                             <div className="space-y-4">
                                <h4 className="font-medium flex items-center gap-2"><Dna /> Chronic Illnesses</h4>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                     {chronicConditionsList.map(item => (
                                        <div key={item} className="flex items-center space-x-2">
                                            <Checkbox id={`illness-${item}`} 
                                                onCheckedChange={(checked) => {
                                                    const current = watch('chronicIllnesses') || [];
                                                    const newSelection = checked ? [...current, { name: item }] : current.filter(val => val.name !== item);
                                                    setValue('chronicIllnesses', newSelection);
                                                }}
                                            />
                                            <Label htmlFor={`illness-${item}`}>{item}</Label>
                                        </div>
                                     ))}
                                </div>
                                {selectedChronicIllnesses.length > 0 && (
                                    <div className="space-y-6 pt-4">
                                        {selectedChronicIllnesses.map((illness, index) => (
                                            <div key={index} className="p-4 border rounded-lg space-y-4">
                                                <h5 className="font-semibold">{illness.name}</h5>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label>Diagnosis Year (Optional)</Label>
                                                        <Input type="number" {...register(`chronicIllnesses.${index}.diagnosisYear`, { valueAsNumber: true })} placeholder="e.g., 2020" />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>Severity (Optional)</Label>
                                                        <Controller control={control} name={`chronicIllnesses.${index}.severity`} render={({ field }) => (
                                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                                <SelectTrigger><SelectValue placeholder="Select Severity" /></SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="Mild">Mild</SelectItem>
                                                                    <SelectItem value="Moderate">Moderate</SelectItem>
                                                                    <SelectItem value="Severe">Severe</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        )}/>
                                                    </div>
                                                    <div className="space-y-2 col-span-full">
                                                        <Label>Treating Doctor (Optional)</Label>
                                                        <Input {...register(`chronicIllnesses.${index}.treatingDoctor`)} placeholder="e.g., Dr. Smith" />
                                                    </div>
                                                     <div className="flex items-center space-x-2">
                                                        <Controller control={control} name={`chronicIllnesses.${index}.isManaged`} render={({ field }) => (
                                                            <Checkbox id={`managed-${index}`} checked={field.value} onCheckedChange={field.onChange} />
                                                        )}/>
                                                        <Label htmlFor={`managed-${index}`}>Is this condition being managed?</Label>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <div className="space-y-2 pt-4">
                                    <Label htmlFor="customIllnesses">Other Conditions (please specify)</Label>
                                    <Input id="customIllnesses" {...register('customIllnesses')} />
                                </div>
                            </div>
                             <div className="space-y-4 border-t pt-6">
                                <h4 className="font-medium flex items-center gap-2"><Pill /> Long-Term Medications</h4>
                                {medications.map((field, index) => (
                                    <div key={field.id} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end p-4 border rounded-lg">
                                        <div className="space-y-2"><Label>Medication Name</Label><Input {...register(`medications.${index}.name` as const)} /></div>
                                        <div className="space-y-2"><Label>Dosage</Label><Input {...register(`medications.${index}.dosage` as const)} /></div>
                                        <div className="flex items-center gap-2">
                                             <div className="space-y-2 flex-1"><Label>Frequency</Label><Input {...register(`medications.${index}.frequency` as const)} /></div>
                                            <Button type="button" variant="ghost" size="icon" onClick={() => removeMedication(index)}><Trash2 className="text-destructive w-4 h-4"/></Button>
                                        </div>
                                         <div className="sm:col-span-3 space-y-2">
                                            <Label>Prescribing Doctor (Optional)</Label>
                                            <Input {...register(`medications.${index}.prescribingDoctor` as const)} />
                                        </div>
                                    </div>
                                ))}
                                <Button type="button" variant="outline" onClick={() => appendMedication({ name: '', dosage: '', frequency: '' })}><PlusCircle className="mr-2"/>Add Medication</Button>
                             </div>
                             <div className="space-y-4 border-t pt-6">
                                <h4 className="font-medium flex items-center gap-2"><Wheat /> Allergies</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                     <div className="space-y-2"><Label htmlFor="drugAllergies">Drug Allergies</Label><Input id="drugAllergies" {...register('allergies.drugAllergies')} placeholder="e.g., Penicillin"/></div>
                                     <div className="space-y-2"><Label htmlFor="foodAllergies">Food Allergies</Label><Input id="foodAllergies" {...register('allergies.foodAllergies')} placeholder="e.g., Peanuts"/></div>
                                     <div className="space-y-2"><Label htmlFor="otherAllergies">Other Allergies</Label><Input id="otherAllergies" {...register('allergies.otherAllergies')} placeholder="e.g., Pollen"/></div>
                                </div>
                             </div>
                        </AccordionContent>
                    </AccordionItem>
                    
                    {/* Surgeries and Vaccinations */}
                    <AccordionItem value="item-5">
                         <AccordionTrigger className="text-xl font-semibold flex items-center gap-2"><Activity /> Surgeries & Vaccinations</AccordionTrigger>
                         <AccordionContent className="pt-4 space-y-8">
                             <div className="space-y-4">
                                 <h4 className="font-medium flex items-center gap-2"><Stethoscope /> Past Surgeries</h4>
                                 {surgeries.map((field, index) => (
                                     <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                                        <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => removeSurgery(index)}><Trash2 className="text-destructive w-4 h-4"/></Button>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Surgery Name</Label>
                                                <Input {...register(`pastSurgeries.${index}.name` as const)} />
                                            </div>
                                             <div className="space-y-2">
                                                <Label>Date of Surgery</Label>
                                                <Controller control={control} name={`pastSurgeries.${index}.date` as const} render={({ field }) => (
                                                    <Popover><PopoverTrigger asChild>
                                                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                        </Button>
                                                    </PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} captionLayout="dropdown-buttons" fromYear={1920} toYear={new Date().getFullYear()} initialFocus /></PopoverContent></Popover>
                                                )}/>
                                            </div>
                                             <div className="space-y-2 col-span-full"><Label>Hospital / Clinic (Optional)</Label><Input {...register(`pastSurgeries.${index}.hospital` as const)} /></div>
                                             <div className="space-y-2 col-span-full"><Label>Complications (Optional)</Label><Input {...register(`pastSurgeries.${index}.complications` as const)} /></div>
                                        </div>
                                     </div>
                                 ))}
                                 <Button type="button" variant="outline" onClick={() => appendSurgery({ name: '', date: new Date(), hospital: '', complications: ''})}><PlusCircle className="mr-2"/>Add Surgery</Button>
                             </div>

                             <div className="space-y-4 border-t pt-6">
                                 <h4 className="font-medium flex items-center gap-2"><Syringe /> Vaccinations</h4>
                                 <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {vaccinationList.map(item => (
                                        <div key={item} className="flex items-center space-x-2">
                                            <Checkbox id={`vaccine-${item}`} onCheckedChange={(checked) => {
                                                const current = watch('vaccinations') || [];
                                                const newSelection = checked ? [...current, item] : current.filter(val => val !== item);
                                                setValue('vaccinations', newSelection);
                                            }} />
                                            <Label htmlFor={`vaccine-${item}`}>{item}</Label>
                                        </div>
                                    ))}
                                 </div>
                             </div>
                         </AccordionContent>
                    </AccordionItem>

                     {/* Family History */}
                    <AccordionItem value="item-6">
                        <AccordionTrigger className="text-xl font-semibold flex items-center gap-2"><Users2 /> Family History</AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-4">
                             <p className="text-sm text-muted-foreground">Select any conditions that run in your immediate family (parents, siblings, children).</p>
                             <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {familyHistoryList.map(item => (
                                    <div key={item} className="flex items-center space-x-2">
                                        <Checkbox id={`family-${item}`} onCheckedChange={(checked) => {
                                            const current = watch('familyHistory') || [];
                                            const newSelection = checked ? [...current, item] : current.filter(val => val !== item);
                                            setValue('familyHistory', newSelection);
                                        }} />
                                        <Label htmlFor={`family-${item}`}>{item}</Label>
                                    </div>
                                ))}
                             </div>
                        </AccordionContent>
                    </AccordionItem>
                    
                    {/* Lifestyle and Mental Health */}
                    <AccordionItem value="item-7">
                        <AccordionTrigger className="text-xl font-semibold flex items-center gap-2"><Leaf /> Lifestyle & Mental Health</AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-8">
                             <div className="space-y-4">
                                <h4 className="font-medium flex items-center gap-2">Lifestyle</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-lg">
                                    <div className="space-y-2">
                                        <Label>Smoking Status</Label>
                                        <Controller control={control} name="lifestyle.smokingStatus" render={({ field }) => (
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="non-smoker">Non-smoker</SelectItem>
                                                    <SelectItem value="ex-smoker">Ex-smoker</SelectItem>
                                                    <SelectItem value="current-smoker">Current smoker</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}/>
                                    </div>
                                    {watchSmokingStatus === 'current-smoker' && (
                                        <div className="space-y-2">
                                            <Label>Smoking Frequency</Label>
                                            <Input {...register('lifestyle.smokingFrequency')} placeholder="e.g., 10 cigarettes per day" />
                                        </div>
                                    )}
                                    <div className="space-y-2">
                                        <Label>Alcohol Consumption</Label>
                                         <Controller control={control} name="lifestyle.alcoholConsumption" render={({ field }) => (
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <SelectTrigger><SelectValue placeholder="Select frequency" /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="never">Never</SelectItem>
                                                    <SelectItem value="rarely">Rarely (a few times a year)</SelectItem>
                                                    <SelectItem value="socially">Socially (a few times a month)</SelectItem>
                                                    <SelectItem value="regularly">Regularly (a few times a week)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}/>
                                    </div>
                                     <div className="space-y-2">
                                        <Label>Physical Activity Level</Label>
                                         <Controller control={control} name="lifestyle.activityLevel" render={({ field }) => (
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <SelectTrigger><SelectValue placeholder="Select activity level" /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="sedentary">Sedentary (little to no exercise)</SelectItem>
                                                    <SelectItem value="lightly-active">Lightly Active (1-2 days/week)</SelectItem>
                                                    <SelectItem value="moderately-active">Moderately Active (3-4 days/week)</SelectItem>
                                                    <SelectItem value="very-active">Very Active (5-7 days/week)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}/>
                                    </div>
                                     <div className="space-y-2">
                                        <Label>Diet Type</Label>
                                        <Input {...register('lifestyle.dietType')} placeholder="e.g., Balanced, Vegetarian, Vegan" />
                                    </div>
                                     <div className="space-y-2">
                                        <Label>Typical Sleep Quality</Label>
                                        <Controller control={control} name="lifestyle.sleepQuality" render={({ field }) => (
                                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex items-center space-x-4 pt-2">
                                                <div className="flex items-center space-x-2"><RadioGroupItem value="poor" id="sleep-poor" /><Label htmlFor="sleep-poor">Poor</Label></div>
                                                <div className="flex items-center space-x-2"><RadioGroupItem value="moderate" id="sleep-moderate" /><Label htmlFor="sleep-moderate">Moderate</Label></div>
                                                <div className="flex items-center space-x-2"><RadioGroupItem value="good" id="sleep-good" /><Label htmlFor="sleep-good">Good</Label></div>
                                            </RadioGroup>
                                        )}/>
                                    </div>
                                </div>
                             </div>
                             <div className="space-y-4 border-t pt-6">
                                <h4 className="font-medium flex items-center gap-2"><Brain /> Mental Health (Optional)</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-lg">
                                    {['anxiety', 'depression', 'stress'].map(item => (
                                        <div key={item} className="space-y-2">
                                            <Label>{`Current ${item.charAt(0).toUpperCase() + item.slice(1)} Level`}</Label>
                                            <Controller control={control} name={`mentalHealth.${item}Level` as any} render={({ field }) => (
                                                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex items-center space-x-4 pt-2">
                                                    <div className="flex items-center space-x-2"><RadioGroupItem value="low" id={`${item}-low`} /><Label htmlFor={`${item}-low`}>Low</Label></div>
                                                    <div className="flex items-center space-x-2"><RadioGroupItem value="moderate" id={`${item}-moderate`} /><Label htmlFor={`${item}-moderate`}>Moderate</Label></div>
                                                    <div className="flex items-center space-x-2"><RadioGroupItem value="high" id={`${item}-high`} /><Label htmlFor={`${item}-high`}>High</Label></div>
                                                </RadioGroup>
                                            )}/>
                                        </div>
                                    ))}
                                    <div className="space-y-2 md:col-span-2">
                                        <Label>Any past mental health diagnoses?</Label>
                                        <Input {...register('mentalHealth.pastDiagnosis')} placeholder="e.g., GAD, MDD" />
                                    </div>
                                </div>
                             </div>
                        </AccordionContent>
                    </AccordionItem>
                    
                    {/* Other Information */}
                    <AccordionItem value="item-8">
                        <AccordionTrigger className="text-xl font-semibold flex items-center gap-2"><HeartPulse /> Other Information (Optional)</AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-8">
                            <div className="space-y-4">
                                <h4 className="font-medium flex items-center gap-2">Reproductive Health</h4>
                                <div className="p-4 border rounded-lg grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>Pregnancy Status</Label>
                                        <Controller control={control} name="reproductiveHealth.pregnancyStatus" render={({ field }) => (
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="not-pregnant">Not Pregnant</SelectItem>
                                                    <SelectItem value="pregnant">Pregnant</SelectItem>
                                                    <SelectItem value="unsure">Unsure</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}/>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Contraception Method</Label>
                                        <Input {...register('reproductiveHealth.contraceptionMethod')} placeholder="e.g., Pill, IUD" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Last Menstrual Period</Label>
                                         <Controller control={control} name="reproductiveHealth.lastMenstrualPeriod" render={({ field }) => (
                                            <Popover><PopoverTrigger asChild>
                                                <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                                    {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                </Button>
                                            </PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover>
                                        )}/>
                                    </div>
                                     <div className="space-y-2">
                                        <Label>Fertility Concerns</Label>
                                        <Input {...register('reproductiveHealth.fertilityConcerns')} />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4 border-t pt-6">
                                <h4 className="font-medium flex items-center gap-2">Disability & Accessibility Needs</h4>
                                <div className="p-4 border rounded-lg space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="flex items-center space-x-2">
                                            <Controller control={control} name="disabilityNeeds.hearingImpairment" render={({ field }) => (
                                                <Checkbox id="hearing-impairment" checked={field.value} onCheckedChange={field.onChange} />
                                            )}/>
                                            <Label htmlFor="hearing-impairment">Hearing Impairment</Label>
                                        </div>
                                         <div className="flex items-center space-x-2">
                                            <Controller control={control} name="disabilityNeeds.mobilityImpairment" render={({ field }) => (
                                                <Checkbox id="mobility-impairment" checked={field.value} onCheckedChange={field.onChange} />
                                            )}/>
                                            <Label htmlFor="mobility-impairment">Mobility Impairment</Label>
                                        </div>
                                         <div className="flex items-center space-x-2">
                                            <Controller control={control} name="disabilityNeeds.visionImpairment" render={({ field }) => (
                                                <Checkbox id="vision-impairment" checked={field.value} onCheckedChange={field.onChange} />
                                            )}/>
                                            <Label htmlFor="vision-impairment">Vision Impairment</Label>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Other needs or required accommodations</Label>
                                        <Textarea {...register('disabilityNeeds.customNeeds')} />
                                    </div>
                                </div>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>

                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                     {isSubmitting ? <><Loader2 className="mr-2 animate-spin"/> Saving Profile...</> : 'Complete & Save My Profile'}
                </Button>
            </form>
            </FormProvider>
        </div>
    );
}

export default dynamic(() => Promise.resolve(OnboardingPage), { ssr: false });

    