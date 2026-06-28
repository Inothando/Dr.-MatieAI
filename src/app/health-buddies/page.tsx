
"use client";

import dynamic from 'next/dynamic';
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Search, MessageSquare, Heart, Bookmark, Flag, Image as ImageIcon, Users, CheckCircle, MoreVertical, Upload, MapPin, Smile, Send, AlertTriangle, Sparkles } from "lucide-react";
import { Banner } from "@/components/banner";
import imageData from '@/lib/placeholder-images.json';
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { useAuth, useCollection, useFirestore } from "@/firebase";
import { addDoc, collection, serverTimestamp, query, orderBy, limit, Timestamp } from "firebase/firestore";
import type { Post } from "@/lib/types";
import { formatDistanceToNow } from 'date-fns';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';


const HealthBuddiesPage = () => {
  const [filters, setFilters] = useState({
    query: "",
    sort: "trending",
    postType: "all",
  });
  const [postText, setPostText] = useState("");
  const [feeling, setFeeling] = useState("");
  const [isEmergency, setIsEmergency] = useState(false);
  const [location, setLocation] = useState<{lat: number; lng: number; name: string} | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiAssisting, setIsAiAssisting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { user } = useAuth() || {};
  const firestore = useFirestore();

  const postsQuery = firestore ? query(collection(firestore, "posts"), orderBy("createdAt", "desc"), limit(20)) : null;
  const { data: posts, loading: postsLoading } = useCollection<Post>(postsQuery);

  const trendingHashtags = ["#MentalHealth", "#Wellness", "#Fitness", "#Acne", "#Nutrition", "#SelfCare"];
  
  const mockPosts: Post[] = [
    {
        id: '1',
        authorId: 'user1',
        authorName: 'Jane Doe',
        authorAvatar: imageData.avatars.janeDoe,
        text: 'Just finished a 5k run this morning! Feeling so energized and grateful for my health journey. Remember to stay hydrated everyone! 💧',
        shortLabel: 'Finished a 5k run!',
        postTypeLabel: 'Success Story',
        feeling: '😊 Feeling okay',
        isEmergency: false,
        isPublic: true,
        location: { lat: -33.93, lng: 18.42, name: 'Cape Town' },
        media: [],
        tags: ['#Fitness', '#Wellness', '#Running'],
        mentions: [],
        reactions: { love: 28, clap: 15 },
        commentCount: 7,
        createdAt: new Timestamp(Math.floor(Date.now() / 1000) - 3600, 0),
    },
    {
        id: '2',
        authorId: 'user2',
        authorName: 'Dr. John Smith',
        authorAvatar: imageData.avatars.johnSmith,
        text: 'A reminder for everyone: getting enough sleep (7-9 hours) is one of the most effective ways to boost your immune system and improve mental clarity. Don\'t underestimate the power of rest!',
        shortLabel: 'The Importance of Sleep',
        postTypeLabel: 'Doctor\'s Insight',
        feeling: '🤔 Seeking advice',
        isEmergency: false,
        isPublic: true,
        location: null,
        media: [],
        tags: ['#HealthTip', '#Sleep', '#Wellness'],
        mentions: [],
        reactions: { love: 45 },
        commentCount: 12,
        createdAt: new Timestamp(Math.floor(Date.now() / 1000) - 86400, 0),
    },
    {
        id: '3',
        authorId: 'user3',
        authorName: 'Emily Carter',
        authorAvatar: 'https://picsum.photos/seed/emily/100/100',
        text: 'I\'ve been struggling with anxiety lately, and it\'s been tough to manage work and daily life. Does anyone have any tips or resources that have helped them? Especially looking for mindfulness exercises. #MentalHealth #AnxietySupport',
        shortLabel: 'Struggling with anxiety...',
        postTypeLabel: 'Question',
        feeling: '😷 Feeling unwell',
        isEmergency: false,
isPublic: true,
        location: null,
        media: [],
        tags: ['#MentalHealth', '#AnxietySupport'],
        mentions: [],
        reactions: { love: 56, clap: 3 },
        commentCount: 23,
        createdAt: new Timestamp(Math.floor(Date.now() / 1000) - 172800, 0),
    },
     {
        id: '4',
        authorId: 'user4',
        authorName: 'Bongani Moyo',
        authorAvatar: 'https://picsum.photos/seed/bongani/100/100',
        text: 'SOS needed near Greenmarket Square. Unresponsive person on the sidewalk. I have called emergency services but more assistance would be appreciated if anyone is nearby.',
        shortLabel: 'EMERGENCY SOS',
        postTypeLabel: 'EMERGENCY',
        feeling: '🆘 In danger',
        isEmergency: true,
        isPublic: true,
        location: { lat: -33.92, lng: 18.42, name: 'Greenmarket Square' },
        media: [],
        tags: ['#emergency', '#sos'],
        mentions: [],
        reactions: { love: 5 },
        commentCount: 2,
        createdAt: new Timestamp(Math.floor(Date.now() / 1000) - 600, 0),
    },
  ];

  const mockExpertPosts: Post[] = [
    {
        id: 'doc1',
        authorId: 'doc_user1',
        authorName: 'Dr. Emily Carter, Cardiologist',
        authorAvatar: 'https://picsum.photos/seed/dremily/100/100',
        text: 'An important reminder for heart health: aim for at least 30 minutes of moderate exercise most days of the week. This could be a brisk walk, a cycle, or even dancing! Consistency is more important than intensity. #HeartHealth #Cardiology #Wellness',
        shortLabel: 'Tip for a Healthy Heart',
        postTypeLabel: 'Expert Insight',
        feeling: null,
        isEmergency: false,
        isPublic: true,
        location: null,
        media: [],
        tags: ['#HeartHealth', '#Cardiology', '#Wellness'],
        mentions: [],
        reactions: { love: 102, clap: 45 },
        commentCount: 18,
        createdAt: new Timestamp(Math.floor(Date.now() / 1000) - 86400 * 2, 0),
    },
    {
        id: 'doc2',
        authorId: 'doc_user2',
        authorName: 'Ben Khumalo, Registered Dietitian',
        authorAvatar: 'https://picsum.photos/seed/drben/100/100',
        text: 'Many people confuse dehydration with hunger. Before reaching for a snack, try drinking a glass of water and wait 15 minutes. Proper hydration is key for energy levels, skin health, and overall bodily function. #Hydration #HealthTip #Nutrition',
        shortLabel: 'Dehydration vs. Hunger',
        postTypeLabel: 'Expert Insight',
        feeling: null,
        isEmergency: false,
        isPublic: true,
        location: null,
        media: [],
        tags: ['#Hydration', '#HealthTip', '#Nutrition'],
        mentions: [],
        reactions: { love: 95, clap: 30 },
        commentCount: 15,
        createdAt: new Timestamp(Math.floor(Date.now() / 1000) - 86400 * 3, 0),
    },
     {
        id: 'doc3',
        authorId: 'doc_user3',
        authorName: 'Sarah Chen, Clinical Psychologist',
        authorAvatar: 'https://picsum.photos/seed/drsarah/100/100',
        text: 'A simple grounding technique for moments of high anxiety is the 5-4-3-2-1 method. Name 5 things you can see, 4 things you can feel, 3 things you can hear, 2 things you can smell, and 1 thing you can taste. This brings your focus back to the present moment. #MentalHealth #AnxietyRelief #Mindfulness',
        shortLabel: 'Grounding Technique for Anxiety',
        postTypeLabel: 'Expert Insight',
        feeling: null,
        isEmergency: false,
        isPublic: true,
        location: null,
        media: [],
        tags: ['#MentalHealth', '#AnxietyRelief', '#Mindfulness'],
        mentions: [],
        reactions: { love: 150, clap: 60 },
        commentCount: 25,
        createdAt: new Timestamp(Math.floor(Date.now() / 1000) - 86400 * 4, 0),
    }
  ];

  const displayedPosts = posts && posts.length > 0 ? posts : mockPosts;

  const handleLocation = () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setLocation({ lat: latitude, lng: longitude, name: "Current Location" });
                toast({ title: "Location captured successfully." });
            },
            () => {
                toast({ variant: 'destructive', title: "Location Denied", description: "Could not access your location." });
            }
        );
    } else {
        toast({ variant: 'destructive', title: "Geolocation Not Supported", description: "Your browser does not support geolocation." });
    }
  };

  const handleAiAssist = async () => {
      if (!postText.trim()) {
          toast({ variant: 'destructive', title: "Text is empty", description: "Please write something before using AI Assist." });
          return;
      }
      setIsAiAssisting(true);
      // Simulate AI analysis
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const lowerCaseText = postText.toLowerCase();
      let suggestedFeeling = feeling;
      if (lowerCaseText.includes("sad") || lowerCaseText.includes("anxious") || lowerCaseText.includes("depressed")) {
          suggestedFeeling = "unwell";
      } else if (lowerCaseText.includes("happy") || lowerCaseText.includes("grateful") || lowerCaseText.includes("excited")) {
          suggestedFeeling = "happy";
      }

      let suggestedTags = postText.match(/#\w+/g) || [];
      if (lowerCaseText.includes("stress") || lowerCaseText.includes("anxiety")) {
          if (!suggestedTags.includes("#MentalHealth")) suggestedTags.push("#MentalHealth");
      }
      if (lowerCaseText.includes("gym") || lowerCaseText.includes("workout") || lowerCaseText.includes("run")) {
          if (!suggestedTags.includes("#Fitness")) suggestedTags.push("#Fitness");
      }

      setFeeling(suggestedFeeling);
      setPostText(postText + " " + suggestedTags.filter(tag => !postText.includes(tag)).join(" "));
      
      toast({ title: "AI Assist Complete", description: "Feeling and tags have been suggested." });
      setIsAiAssisting(false);
  }

  const handleSubmitPost = async (emergency = false) => {
        if (!user) {
            toast({ title: "Not logged in", description: "Please log in to create a post." });
            return;
        }

        if (!firestore) {
            toast({ variant: 'destructive', title: "Database Error", description: "Could not connect to the database." });
            return;
        }

        if (!postText.trim()) {
            toast({ variant: 'destructive', title: "Empty Post", description: "Please write something to post." });
            return;
        }

        setIsSubmitting(true);

        let postLocation = location;
        if (emergency && !location) {
             try {
                const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 5000 });
                });
                const { latitude, longitude } = position.coords;
                postLocation = { lat: latitude, lng: longitude, name: "Emergency Location" };
             } catch (error) {
                 toast({ variant: 'destructive', title: "Location Failed", description: "Could not get your location for the emergency post, but sending it anyway." });
             }
        }
        
        const newPost: Omit<Post, 'id' | 'createdAt'> = {
            authorId: user.uid,
            authorName: user.displayName || "Anonymous",
            authorAvatar: user.photoURL || "",
            text: postText,
            feeling: feeling || null,
            location: postLocation,
            isEmergency: emergency,
            isPublic: !emergency, // Public by default, unless it's an emergency post (which has special handling)
            media: [], // File uploads not implemented yet
            tags: postText.match(/#\w+/g) || [],
            mentions: [], // Mentions not implemented yet
            reactions: {},
            commentCount: 0,
            postTypeLabel: emergency ? 'EMERGENCY' : 'Update',
            shortLabel: postText.substring(0, 50) + (postText.length > 50 ? '...' : ''),
        };

        const postCollection = collection(firestore, "posts");
        addDoc(postCollection, {
            ...newPost,
            createdAt: serverTimestamp(),
        })
        .then(() => {
            toast({ title: emergency ? "Emergency post sent!" : "Post created successfully!", description: emergency ? "Your location has been shared publicly." : "" });
            // Reset form
            setPostText("");
            setFeeling("");
            setLocation(null);
        })
        .catch(async (serverError) => {
            if (serverError.code === 'permission-denied') {
                const permissionError = new FirestorePermissionError({
                    path: postCollection.path,
                    operation: 'create',
                    requestResourceData: newPost,
                });
                errorEmitter.emit('permission-error', permissionError);
                 toast({ variant: 'destructive', title: "Post Failed", description: "You do not have permission to create a post." });
            } else {
                 toast({ variant: 'destructive', title: "Post Failed", description: "Could not save your post. Please try again." });
            }
        })
        .finally(() => {
            setIsSubmitting(false);
        });
    };


  return (
    <>
      <div className="container mx-auto max-w-5xl py-8 px-4">
        <div className="text-center space-y-4 mb-12">
          <Users className="w-16 h-16 mx-auto text-primary" />
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
            Health Buddies™
          </h1>
          <p className="text-muted-foreground md:text-xl max-w-2xl mx-auto">
            Connect with others who share your health journey. Share tips, learn from verified experts, and discover what’s trending.
          </p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-center mb-6 p-4 rounded-lg bg-card/80 backdrop-blur-sm border">
          <div className="relative md:col-span-2 lg:col-span-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input id="searchInput" placeholder="AI-powered search (e.g. 'how to deal with stress')" className="pl-10" />
          </div>
          <Select defaultValue="trending">
            <SelectTrigger id="sortSelect"><SelectValue placeholder="Sort" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="trending">Trending</SelectItem>
              <SelectItem value="latest">Latest</SelectItem>
              <SelectItem value="relevant">Most Relevant</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="all">
            <SelectTrigger id="typeSelect"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="advice">Advice</SelectItem>
              <SelectItem value="question">Question</SelectItem>
              <SelectItem value="success">Success Story</SelectItem>
              <SelectItem value="doctor">Expert Insight</SelectItem>
            </SelectContent>
          </Select>
        </div>
          <div className="flex justify-between items-center mb-6">
              <div className="flex flex-wrap gap-2 items-center">
                  <p className="text-sm font-semibold mr-2">Trending:</p>
                  {trendingHashtags.map(tag => (
                      <Badge key={tag} variant="secondary" className="cursor-pointer hover:bg-primary/20">{tag}</Badge>
                  ))}
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button disabled={!user}>New Post</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Create a Post</DialogTitle>
                        <DialogDescription>
                            Share an update, ask a question, or use AI to help craft your message.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Textarea 
                                id="post-text" 
                                maxLength={280} 
                                rows={5} 
                                placeholder="Describe your experience, question, or update..." 
                                value={postText}
                                onChange={(e) => setPostText(e.target.value)}
                                disabled={isSubmitting || isAiAssisting}
                            />
                            <div className="text-xs text-right text-muted-foreground">{postText.length} / 280</div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={isSubmitting || isAiAssisting}>
                                <Upload className="mr-2" /> Upload Media
                            </Button>
                            <input ref={fileInputRef} type="file" accept="image/*,video/*" multiple className="hidden" />
                            <Button variant="outline" size="sm" onClick={handleLocation} disabled={isSubmitting || isAiAssisting}>
                                <MapPin className="mr-2" /> {location ? 'Location Added' : 'Add Location'}
                            </Button>
                             <Button variant="outline" size="sm" onClick={handleAiAssist} disabled={isSubmitting || isAiAssisting}>
                                <Sparkles className="mr-2" /> {isAiAssisting ? 'Analyzing...' : 'AI Assist'}
                            </Button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Select value={feeling} onValueChange={setFeeling} disabled={isSubmitting || isAiAssisting}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Add feeling / status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="happy">😊 Feeling okay</SelectItem>
                                    <SelectItem value="unwell">😷 Feeling unwell</SelectItem>
                                    <SelectItem value="hurt">🤕 Feeling hurt</SelectItem>
                                    <SelectItem value="dizzy">😟 Feeling dizzy</SelectItem>
                                    <SelectItem value="seeking-advice">🤔 Seeking advice</SelectItem>
                                    <SelectItem value="grateful">💖 Grateful</SelectItem>
                                    <SelectItem value="danger">🆘 In danger</SelectItem>
                                </SelectContent>
                            </Select>
                            <Input placeholder="@Tag responders or groups" disabled={isSubmitting || isAiAssisting} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" disabled={isSubmitting} onClick={() => toast({ title: "Drafts coming soon!" })}>Save Draft</Button>
                        <Button onClick={() => handleSubmitPost(false)} disabled={isSubmitting || isAiAssisting}>
                            <Send className="mr-2" /> {isSubmitting ? 'Posting...' : 'Post'}
                        </Button>
                        <Button variant="destructive" onClick={() => handleSubmitPost(true)} disabled={isSubmitting || isAiAssisting}>
                           <AlertTriangle className="mr-2" /> {isSubmitting ? 'Posting...' : 'Emergency Post'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
              </Dialog>
          </div>


        {/* Tabs and Feed */}
        <Tabs defaultValue="feed" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-card/80 backdrop-blur-sm">
            <TabsTrigger value="for-you">For You</TabsTrigger>
            <TabsTrigger value="feed">Feed</TabsTrigger>
            <TabsTrigger value="doctors">Expert Insights</TabsTrigger>
            <TabsTrigger value="saved">Saved</TabsTrigger>
          </TabsList>

          <TabsContent value="for-you" className="mt-6 text-center py-16 text-muted-foreground">
              <Sparkles className="w-12 h-12 mx-auto mb-4" />
              <p className="font-semibold">Your personalized feed is coming soon!</p>
              <p>This is where our AI will bring you the most relevant posts based on your interests.</p>
          </TabsContent>

          <TabsContent value="feed" className="mt-6">
              <div className="space-y-6">
                  {postsLoading && Array.from({ length: 3 }).map((_, i) => (
                      <Card key={i}>
                          <CardContent className="p-6 space-y-4">
                              <div className="flex items-center gap-3">
                                  <Skeleton className="h-10 w-10 rounded-full" />
                                  <div className="space-y-2">
                                      <Skeleton className="h-4 w-32" />
                                      <Skeleton className="h-3 w-24" />
                                  </div>
                              </div>
                              <Skeleton className="h-5 w-3/4" />
                              <Skeleton className="h-4 w-full" />
                              <Skeleton className="h-4 w-5/6" />
                          </CardContent>
                      </Card>
                  ))}
                  {!postsLoading && posts && posts.length > 0 ? posts.map(post => {
                    const createdAtDate = post.createdAt instanceof Timestamp ? post.createdAt.toDate() : new Date();
                    return (
                      <Card key={post.id} className={cn("bg-card/80 backdrop-blur-sm transition-all", post.isEmergency && "border-destructive animate-pulse-red")}>
                          <CardContent className="p-6 space-y-4">
                              <div className="flex justify-between items-start">
                                  <div className="flex items-center gap-3">
                                      <Avatar>
                                          <AvatarImage src={post.authorAvatar} alt={`${post.authorName}'s avatar`} />
                                          <AvatarFallback>{post.authorName.charAt(0)}</AvatarFallback>
                                      </Avatar>
                                      <div>
                                          <div className="flex items-center gap-2">
                                              <p className="font-semibold">{post.authorName}</p>
                                          </div>
                                          <p className="text-xs text-muted-foreground">{formatDistanceToNow(createdAtDate, { addSuffix: true })}</p>
                                      </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                      <Badge variant={post.isEmergency ? 'destructive' : 'outline'}>{post.isEmergency ? 'EMERGENCY' : post.postTypeLabel}</Badge>
                                      <Button variant="ghost" size="icon" className="w-8 h-8"><MoreVertical /></Button>
                                  </div>
                              </div>
                              
                              <h3 className="text-lg font-bold">{post.shortLabel}</h3>
                              <p className="text-foreground/90">{post.text}</p>
                              
                              {post.media.length > 0 && (
                                  <Image src={post.media[0].url} alt={`Media for post: ${post.shortLabel}`} width={600} height={400} className="rounded-lg border w-full object-cover" />
                              )}

                              <p className="text-sm text-primary font-medium">{post.tags.join(' ')}</p>

                              <div className="flex justify-between items-center pt-2 border-t">
                                  <div className="flex items-center gap-4 text-muted-foreground">
                                      <Button variant="ghost" size="sm" className="flex items-center gap-2"><Heart className="w-4 h-4" /> {post.reactions?.love || 0}</Button>
                                      <Button variant="ghost" size="sm" className="flex items-center gap-2"><MessageSquare className="w-4 h-4" /> {post.commentCount || 0}</Button>
                                  </div>
                                  <Button variant="ghost" size="sm"><Bookmark className="w-4 h-4 mr-2" /> Save</Button>
                              </div>
                          </CardContent>
                      </Card>
                  )}) : !postsLoading && (
                      <div className="text-center py-16 text-muted-foreground">
                          <p>No posts in the feed yet. Be the first to share!</p>
                      </div>
                  )}
              </div>
          </TabsContent>
          <TabsContent value="doctors" className="mt-6">
            <div className="space-y-6">
                {mockExpertPosts.map(post => {
                    const createdAtDate = post.createdAt instanceof Timestamp ? post.createdAt.toDate() : new Date();
                    return (
                    <Card key={post.id} className="bg-card/80 backdrop-blur-sm border-primary/20">
                        <CardContent className="p-6 space-y-4">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={post.authorAvatar} alt={`${post.authorName}'s avatar`} />
                                        <AvatarFallback>{post.authorName.replace(/,.*/, "").replace("Dr. ", "").charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-semibold">{post.authorName}</p>
                                            <CheckCircle className="w-4 h-4 text-primary" />
                                        </div>
                                        <p className="text-xs text-muted-foreground">{formatDistanceToNow(createdAtDate, { addSuffix: true })}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="border-primary text-primary">{post.postTypeLabel}</Badge>
                                    <Button variant="ghost" size="icon" className="w-8 h-8"><MoreVertical /></Button>
                                </div>
                            </div>
                            
                            <h3 className="text-lg font-bold">{post.shortLabel}</h3>
                            <p className="text-foreground/90">{post.text}</p>

                            <p className="text-sm text-primary font-medium">{post.tags.join(' ')}</p>

                            <div className="flex justify-between items-center pt-2 border-t">
                                <div className="flex items-center gap-4 text-muted-foreground">
                                    <Button variant="ghost" size="sm" className="flex items-center gap-2"><Heart className="w-4 h-4" /> {post.reactions?.love || 0}</Button>
                                    <Button variant="ghost" size="sm" className="flex items-center gap-2"><MessageSquare className="w-4 h-4" /> {post.commentCount || 0}</Button>
                                </div>
                                <Button variant="ghost" size="sm"><Bookmark className="w-4 h-4 mr-2" /> Save</Button>
                            </div>
                        </CardContent>
                    </Card>
                )})}
            </div>
          </TabsContent>
          <TabsContent value="saved" className="text-center py-16 text-muted-foreground">
              <p>Your saved posts will appear here. Coming soon!</p>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

export default dynamic(() => Promise.resolve(HealthBuddiesPage), { ssr: false });

    