
"use client";

import dynamic from 'next/dynamic';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BrainCircuit, Wind, Smile, BookOpen, Mic, Bot, Sparkles, Play, Pause, RefreshCw, Loader2, Calendar, ArrowRight, BookText, LogIn } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from "@/lib/utils";
import { useAuth, useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot, orderBy, Timestamp, deleteDoc, doc } from 'firebase/firestore';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';

// AI Flow Imports
import { 
  getMeditation, 
  getMeditationAudio,
  getBreathingExercise, 
  getJournalInsight,
  getWellnessArticle
} from "@/ai/flows/mind-care-flow";
import type { 
  MeditationOutput, 
  BreathingOutput,
  JournalInsightOutput,
  WellnessArticle,
} from "@/ai/flows/mind-care-flow";
import type { JournalEntry as JournalEntryType } from '@/lib/types';
import Markdown from 'react-markdown';


// --- GuidedMeditation Component ---
const GuidedMeditation = () => {
  const [topic, setTopic] = useState("stress relief");
  const [duration, setDuration] = useState("5");
  const [meditation, setMeditation] = useState<MeditationOutput | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const suggestedTopics = ["Stress Relief", "Focus", "Gratitude", "Sleep", "Anxiety", "Self-Compassion"];

  useEffect(() => {
    // Cleanup audio element on component unmount
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleGenerateScript = async () => {
    setIsGeneratingScript(true);
    setMeditation(null);
    setAudioUrl(null);
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    
    try {
      const response = await getMeditation({ topic, duration: Number(duration) });
      setMeditation(response);
    } catch (e) {
      console.error("Failed to generate script:", e);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleGenerateAudio = async () => {
    if (!meditation?.script) return;
    setIsGeneratingAudio(true);
    setAudioUrl(null);

    try {
        const response = await getMeditationAudio(meditation.script);
        setAudioUrl(response.media);
        const newAudio = new Audio(response.media);
        newAudio.onended = () => setIsPlaying(false);
        audioRef.current = newAudio;
    } catch (e) {
      console.error("Failed to generate audio:", e);
    } finally {
      setIsGeneratingAudio(false);
    }
  };
  
  const togglePlayPause = () => {
    if (audioRef.current) {
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-background/50">
        <CardHeader>
          <CardTitle>Create Your Meditation</CardTitle>
          <CardDescription>Describe what's on your mind, or pick a topic.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Textarea 
              placeholder="How are you feeling? e.g., 'I'm feeling overwhelmed by work' or 'I want to practice gratitude'"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="min-h-[80px]"
            />
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger><SelectValue placeholder="Duration" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2 Minutes</SelectItem>
                <SelectItem value="5">5 Minutes</SelectItem>
                <SelectItem value="10">10 Minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>
           <div className="space-y-3">
              <p className="text-sm font-medium text-muted-foreground">Or pick a suggestion:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedTopics.map((suggestedTopic) => (
                    <Badge
                    key={suggestedTopic}
                    variant={topic.toLowerCase() === suggestedTopic.toLowerCase() ? "default" : "secondary"}
                    onClick={() => setTopic(suggestedTopic)}
                    className="cursor-pointer"
                    >
                    {suggestedTopic}
                    </Badge>
                ))}
            </div>
          </div>
          <Button onClick={handleGenerateScript} disabled={isGeneratingScript || !topic} className="w-full">
            {isGeneratingScript ? "Generating Script..." : "Generate Script"}
            <Sparkles className="ml-2" />
          </Button>
        </CardContent>
      </Card>
      
      {isGeneratingScript && (
        <Card><CardContent className="p-6 space-y-4"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" /></CardContent></Card>
      )}

      {meditation && (
        <Card className="bg-background/50">
          <CardHeader><CardTitle>{meditation.title}</CardTitle><CardDescription>Read the script below or generate audio to listen along.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
             <div className="flex flex-col sm:flex-row gap-4">
                <Button onClick={handleGenerateAudio} disabled={isGeneratingAudio} className="flex-1">
                    {isGeneratingAudio && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isGeneratingAudio ? "Creating Audio..." : "Listen with Aura"}
                </Button>
                {audioUrl && (
                     <Button onClick={togglePlayPause} disabled={!audioUrl} variant="secondary" className="flex-1">
                        {isPlaying ? <Pause className="mr-2"/> : <Play className="mr-2"/>}
                        {isPlaying ? "Pause" : "Play"}
                    </Button>
                )}
             </div>
            <div className="prose prose-lg dark:prose-invert max-w-none max-h-96 overflow-y-auto bg-muted/50 p-4 rounded-lg"><p className="whitespace-pre-line">{meditation.script}</p></div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// --- BreathingExercises Component ---
const BreathingExercises = () => {
    const [technique, setTechnique] = useState<'box' | '4-7-8' | 'pursed-lip'>('box');
    const [exercise, setExercise] = useState<BreathingOutput | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAnimating, setIsAnimating] = useState(false);
    const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const phaseTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const audioUrls = useRef<Record<string, string>>({});

    const fetchExercise = async (selectedTechnique: 'box' | '4-7-8' | 'pursed-lip') => {
        setIsLoading(true);
        handleReset();
        try {
            const response = await getBreathingExercise({ technique: selectedTechnique });
            setExercise(response);
            audioUrls.current = response.audio || {};
        } catch (e) { console.error("Failed to fetch exercise:", e); }
        finally { setIsLoading(false); }
    };
    
    useEffect(() => {
        fetchExercise(technique);
    }, [technique]);

    useEffect(() => {
        if (isAnimating && exercise) {
            const phase = exercise.pattern[currentPhaseIndex];
            const audioSrc = audioUrls.current[phase.phase];
            if (audioSrc) {
                if (audioRef.current) audioRef.current.pause();
                const newAudio = new Audio(audioSrc);
                audioRef.current = newAudio;
                audioRef.current.play();
            }

            phaseTimeoutRef.current = setTimeout(() => {
                setCurrentPhaseIndex((prev) => (prev + 1) % exercise.pattern.length);
            }, phase.duration * 1000);
        } else {
             if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
             if (audioRef.current) audioRef.current.pause();
        }

        return () => {
            if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
        };
    }, [isAnimating, currentPhaseIndex, exercise]);

    const handleReset = () => {
        setIsAnimating(false);
        setCurrentPhaseIndex(0);
        if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }
    };

    const toggleAnimation = () => {
        if (isAnimating) {
            handleReset();
        } else {
            setCurrentPhaseIndex(0);
            setIsAnimating(true);
        }
    };

    const currentPhaseInfo = exercise?.pattern[currentPhaseIndex];

    return (
        <Card className="bg-background/50">
            <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <CardTitle>Select a Technique</CardTitle>
                    <Select value={technique} onValueChange={(value) => setTechnique(value as any)} disabled={isLoading}>
                        <SelectTrigger className="w-full sm:w-[200px]"><SelectValue placeholder="Select technique" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="box">Box Breathing</SelectItem>
                            <SelectItem value="4-7-8">4-7-8 Breathing</SelectItem>
                            <SelectItem value="pursed-lip">Pursed-Lip Breathing</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                {isLoading ? (
                    <><div className="flex flex-col justify-center items-center h-64 space-y-4"><Skeleton className="w-48 h-48 rounded-full" /><Skeleton className="h-6 w-32" /></div><div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /></div></>
                ) : exercise && (
                    <>
                        <div className="flex flex-col justify-center items-center h-64 space-y-4">
                             <div className="relative w-48 h-48">
                                <div 
                                    className="w-full h-full bg-primary/20 rounded-full transition-transform duration-1000 ease-linear"
                                    style={{ animation: isAnimating ? `breathing ${exercise.pattern[currentPhaseIndex].duration}s ease-in-out infinite` : 'none' }}
                                ></div>
                                <div className="absolute inset-0 flex items-center justify-center text-center">
                                    <span className="text-2xl font-bold text-primary-foreground capitalize">{isAnimating ? currentPhaseInfo?.phase : "Start"}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 mt-4">
                                <Button onClick={toggleAnimation} size="lg" className="rounded-full w-20 h-20">{isAnimating ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}</Button>
                                <Button onClick={handleReset} size="lg" variant="outline" className="rounded-full w-20 h-20"><RefreshCw className="w-8 h-8" /></Button>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <h2 className="text-2xl font-bold">{exercise.title}</h2>
                            <div className="prose dark:prose-invert text-muted-foreground"><Markdown>{exercise.instructions}</Markdown></div>
                        </div>
                    </>
                )}
            </CardContent>
            <style jsx global>{`
                @keyframes breathing { 
                    0%, 100% { transform: scale(0.75); } 
                    50% { transform: scale(1); } 
                }
            `}</style>
        </Card>
    );
};

// --- MoodJournal Component ---
const MoodJournal = () => {
    const [mood, setMood] = useState("");
    const [entryText, setEntryText] = useState("");
    const [entries, setEntries] = useState<JournalEntryType[]>([]);
    const [isLoadingEntries, setIsLoadingEntries] = useState(true);
    const [insight, setInsight] = useState<JournalInsightOutput | null>(null);
    const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);
    
    const { user } = useAuth();
    const firestore = useFirestore();

    const suggestedMoods = [
        { mood: "Happy", emoji: "😊" },
        { mood: "Grateful", emoji: "🙏" },
        { mood: "Anxious", emoji: "😟" },
        { mood: "Sad", emoji: "😢" },
        { mood: "Tired", emoji: "😴" },
        { mood: "Hopeful", emoji: "✨" }
    ];

    useEffect(() => {
        if (!user || !firestore) {
            setEntries([]);
            setIsLoadingEntries(false);
            return;
        }
        const entriesCol = collection(firestore, `users/${user.uid}/journalEntries`);
        const q = query(entriesCol, orderBy('createdAt', 'desc'));
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedEntries = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    createdAt: (data.createdAt as Timestamp).toDate(),
                } as JournalEntryType;
            });
            setEntries(fetchedEntries);
            setIsLoadingEntries(false);
        }, (error) => {
             const permissionError = new FirestorePermissionError({
                path: entriesCol.path,
                operation: 'list',
             });
             errorEmitter.emit('permission-error', permissionError);
             setIsLoadingEntries(false);
        });
        return () => unsubscribe();
    }, [user, firestore]);

    const handleSaveEntry = async () => {
        if (!entryText.trim() || !user || !firestore) return;

        const newEntryData = {
            mood: mood || 'Unspecified',
            text: entryText,
            createdAt: serverTimestamp(),
        };

        const entriesCol = collection(firestore, `users/${user.uid}/journalEntries`);
        
        addDoc(entriesCol, newEntryData).then(() => {
            setEntryText("");
            setMood("");
        }).catch(async (serverError: any) => {
            if (serverError.code === 'permission-denied') {
                const permissionError = new FirestorePermissionError({
                    path: entriesCol.path,
                    operation: 'create',
                    requestResourceData: newEntryData,
                });
                errorEmitter.emit('permission-error', permissionError);
            }
        });
    };
    
    const handleDeleteEntry = async (id: string) => {
        if (!id || !user || !firestore) return;
        const docRef = doc(firestore, `users/${user.uid}/journalEntries`, id);
        deleteDoc(docRef).catch(async (serverError: any) => {
             if (serverError.code === 'permission-denied') {
                const permissionError = new FirestorePermissionError({
                    path: docRef.path,
                    operation: 'delete',
                });
                errorEmitter.emit('permission-error', permissionError);
            }
        });
    }

    const handleGetInsight = async () => {
        if (entries.length === 0) return;
        setIsGeneratingInsight(true);
        setInsight(null);
        try {
            // We'll send the last 10 entries for a more focused insight
            const recentEntries = entries.slice(0, 10).map(e => ({...e, createdAt: e.createdAt || new Date()}));
            const response = await getJournalInsight({ entries: recentEntries });
            setInsight(response);
        } catch (e) {
            console.error("Failed to generate insight:", e);
        } finally {
            setIsGeneratingInsight(false);
        }
    };


    return (
        <div className="space-y-8">
            {!user && (
                <Alert variant="default" className="bg-yellow-100 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-700">
                    <LogIn className="h-4 w-4" />
                    <AlertTitle>Login to Use Your Journal</AlertTitle>
                    <AlertDescription>
                        This is your private space. Please <Link href="/login" className="font-bold underline">log in</Link> to save and view your entries.
                    </AlertDescription>
                </Alert>
            )}
            <Card className="bg-background/50">
                <CardHeader><CardTitle>New Journal Entry</CardTitle><CardDescription>Describe your feelings and write what's on your mind.</CardDescription></CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label htmlFor="mood-input" className="font-medium">How are you feeling today?</label>
                            <Input 
                                id="mood-input"
                                placeholder="e.g., A bit anxious but hopeful..."
                                value={mood}
                                onChange={(e) => setMood(e.target.value)}
                                disabled={!user}
                            />
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {suggestedMoods.map(({mood: suggestedMood, emoji}) => (
                                <Badge
                                key={suggestedMood}
                                variant={mood === suggestedMood ? "default" : "secondary"}
                                onClick={() => user && setMood(suggestedMood)}
                                className={cn("cursor-pointer", !user && "cursor-not-allowed opacity-50")}
                                >
                                <span className="mr-2">{emoji}</span>
                                {suggestedMood}
                                </Badge>
                            ))}
                        </div>
                    </div>
                    <Textarea 
                        placeholder="Start writing here... What happened today? What's occupying your thoughts?" 
                        className="min-h-[150px]" 
                        value={entryText} 
                        onChange={(e) => setEntryText(e.target.value)}
                        disabled={!user} 
                    />
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Button onClick={handleSaveEntry} disabled={!entryText.trim() || !user} className="flex-1">Save Entry</Button>
                        <Button variant="outline" asChild className="flex-1">
                            <Link href="/mind-care/chat"><Bot className="mr-2" /> Chat with Aura</Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold flex items-center gap-2"><BookText /> Past Entries</h2>
                     <Button onClick={handleGetInsight} disabled={isGeneratingInsight || entries.length < 3 || !user} variant="outline">
                        {isGeneratingInsight && <Loader2 className="mr-2 animate-spin" />}
                        Ask Aura for Insight
                    </Button>
                </div>
                {isGeneratingInsight && <Card><CardContent className="p-6"><Skeleton className="h-6 w-3/4" /><Skeleton className="h-4 mt-2 w-full" /><Skeleton className="h-4 mt-2 w-5/6" /></CardContent></Card>}
                {insight && (
                    <Card className="bg-primary/10 border-primary/20">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Sparkles className="text-primary"/>Aura's Insight</CardTitle>
                        </CardHeader>
                        <CardContent className="prose dark:prose-invert">
                            <Markdown>{insight.reflection}</Markdown>
                        </CardContent>
                    </Card>
                )}

                {isLoadingEntries ? <Skeleton className="h-24 w-full" /> : entries.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">{!user ? "" : "Your saved journal entries will appear here."}</p>
                ) : (
                    entries.map((item, index) => (
                        <Card key={item.id || index} className="bg-background/50">
                            <CardHeader>
                                <div className="flex justify-between items-center">
                                    <CardTitle className="text-lg">{item.mood}</CardTitle>
                                    <p className="text-sm text-muted-foreground">
                                        {item.createdAt ? new Date(item.createdAt).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' }) : 'Just now'}
                                    </p>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="whitespace-pre-wrap">{item.text}</p>
                            </CardContent>
                            <CardFooter>
                                <Button variant="ghost" size="sm" onClick={() => item.id && handleDeleteEntry(item.id)}>Delete</Button>
                            </CardFooter>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

// --- WellnessArticles Component ---
const WellnessArticles = () => {
    const [articles, setArticles] = useState<WellnessArticle[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadArticle = async () => {
        setIsLoading(true);
        try {
            const article = await getWellnessArticle();
            setArticles(prev => [article, ...prev].slice(0, 5)); // Keep only last 5
        } catch (e) {
            console.error("Failed to load article:", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadArticle(); // Load initial article
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex justify-end">
                <Button onClick={loadArticle} disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 animate-spin" />}
                    Generate New Article
                </Button>
            </div>
            {isLoading && articles.length === 0 && <Skeleton className="h-64 w-full" />}
            {articles.map((article, index) => (
                <Card key={index} className="bg-background/50 flex flex-col hover:border-primary/50 transition-all hover:shadow-lg overflow-hidden">
                    <CardHeader>
                        <Badge variant="secondary" className="w-fit">{article.category}</Badge>
                        <CardTitle className="pt-2">{article.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow prose dark:prose-invert max-w-none">
                        <Markdown>{article.content}</Markdown>
                    </CardContent>
                    <CardFooter>
                         <p className="text-xs text-muted-foreground">{article.readTime} min read</p>
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
};


const MindCarePage = () => {
  return (
    <>
      <div className="container mx-auto max-w-5xl py-12 px-4">
        <div className="text-center space-y-4 mb-12">
          <BrainCircuit className="w-20 h-20 mx-auto text-primary" />
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
            Mind Care™
          </h1>
          <p className="text-muted-foreground md:text-xl max-w-2xl mx-auto">
            Your personal space for mental wellness and emotional support. Explore tools and resources to help you find balance.
          </p>
        </div>

        <Card className="bg-card/80 backdrop-blur-sm mb-8 hover:border-primary/50 transition-all hover:shadow-lg">
            <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Bot className="w-10 h-10 text-primary" />
                    <div>
                        <CardTitle className="text-2xl">Chat with Aura</CardTitle>
                        <CardDescription>Talk with Aura, your AI therapist, for a supportive and reflective conversation whenever you need it.</CardDescription>
                    </div>
                </div>
                <Button asChild size="lg">
                    <Link href="/mind-care/chat">Start Chatting</Link>
                </Button>
            </CardHeader>
        </Card>

        <Tabs defaultValue="journal" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 bg-card/80 backdrop-blur-sm">
            <TabsTrigger value="journal"><Smile className="mr-2" />Journal</TabsTrigger>
            <TabsTrigger value="meditation"><Mic className="mr-2" />Meditation</TabsTrigger>
            <TabsTrigger value="breathing"><Wind className="mr-2" />Breathing</TabsTrigger>
            <TabsTrigger value="articles"><BookOpen className="mr-2" />Articles</TabsTrigger>
          </TabsList>
          
          <TabsContent value="journal" className="mt-6">
            <MoodJournal />
          </TabsContent>
          <TabsContent value="meditation" className="mt-6">
            <GuidedMeditation />
          </TabsContent>
          <TabsContent value="breathing" className="mt-6">
            <BreathingExercises />
          </TabsContent>
          <TabsContent value="articles" className="mt-6">
            <WellnessArticles />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default dynamic(() => Promise.resolve(MindCarePage), { ssr: false });

    