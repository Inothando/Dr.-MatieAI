
"use client";

import { useState, useEffect, useRef } from 'react';
import { Bot, User, Send, Mic, Square } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useAuth } from '@/firebase';
import Link from 'next/link';
import Markdown from 'react-markdown';
import { chatWithAura } from '@/ai/flows/chat-with-aura-flow';
import { useToast } from '@/hooks/use-toast';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'aura';
};

export default function ChatWithAuraPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "Hello! I'm Aura, your mental wellness guide. How are you feeling today, or what's on your mind? I'm here to listen without judgment.", sender: 'aura' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);


  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
          recognitionRef.current = new SpeechRecognition();
          recognitionRef.current.continuous = false;
          recognitionRef.current.interimResults = false;
          recognitionRef.current.lang = 'en-US';

          recognitionRef.current.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
          };

          recognitionRef.current.onerror = (event: any) => {
            if (event.error !== 'no-speech' && event.error !== 'aborted') {
                console.error('Speech recognition error:', event.error);
                toast({ variant: "destructive", title: "Voice Error", description: "Could not start voice recognition. Please check microphone permissions." });
            }
            setIsRecording(false);
          };

          recognitionRef.current.onend = () => {
            setIsRecording(false);
          };
        }
    }
  }, [toast]);
  
  const toggleRecording = () => {
    if (!recognitionRef.current) {
        toast({
          variant: "destructive",
          title: "Not Supported",
          description: "Voice recognition is not supported in your browser.",
        });
        return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
    setIsRecording(!isRecording);
  };


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;

    const userMessage: Message = { id: Date.now().toString(), text: input, sender: 'user' };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
        const historyForAI = newMessages.slice(1).map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'model' as 'user' | 'model',
            content: msg.text,
        }));
        
        const response = await chatWithAura({
            history: historyForAI,
            message: currentInput,
        });

        const auraResponse: Message = {
            id: (Date.now() + 1).toString(),
            text: response.response,
            sender: 'aura',
        };
        setMessages(prev => [...prev, auraResponse]);

    } catch (error) {
        console.error("Error chatting with Aura:", error);
        const errorResponse: Message = {
            id: (Date.now() + 1).toString(),
            text: "I'm having a little trouble connecting right now. Please try again in a moment.",
            sender: 'aura',
        };
        setMessages(prev => [...prev, errorResponse]);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-80px)] bg-background flex flex-col">
      <CardHeader className="border-b z-10 bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <Avatar className="border-2 border-primary">
            <AvatarImage src="/favicon-180x180.png" alt="Aura" />
            <AvatarFallback>A</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle>Chat with Aura</CardTitle>
            <CardDescription>Your personal guide for mental wellness.</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((message) => (
          <div key={message.id} className={cn("flex items-start gap-3 w-full", message.sender === 'user' ? "justify-end" : "justify-start")}>
            {message.sender === 'aura' && (
              <Avatar className="border">
                <AvatarImage src="/favicon-180x180.png" alt="Aura" />
                <AvatarFallback>A</AvatarFallback>
              </Avatar>
            )}
            <div className={cn(
                "prose dark:prose-invert max-w-xl p-3 rounded-lg", 
                message.sender === 'user' ? "bg-primary text-primary-foreground rounded-br-none" : "bg-muted rounded-bl-none"
            )}>
              <Markdown>{message.text}</Markdown>
            </div>
            {message.sender === 'user' && (
              <Avatar>
                <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || "User"} />
                <AvatarFallback>{user?.displayName?.[0] || 'U'}</AvatarFallback>
              </Avatar>
            )}
          </div>
        ))}
         {isLoading && (
            <div className="flex items-start gap-3 w-full justify-start">
                 <Avatar className="border">
                    <AvatarImage src="/favicon-180x180.png" alt="Aura" />
                    <AvatarFallback>A</AvatarFallback>
                </Avatar>
                <div className="p-3 rounded-lg bg-muted rounded-bl-none animate-pulse">
                    Thinking...
                </div>
            </div>
        )}
      </CardContent>

      <div className="p-4 border-t bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto">
          {!user ? (
            <div className="text-center text-muted-foreground">
              Please <Link href="/login" className="underline text-primary">log in</Link> to chat with Aura.
            </div>
          ) : (
            <form onSubmit={handleSendMessage} className="bg-muted/50 rounded-lg p-2 flex items-center gap-2 border">
              <Textarea
                placeholder="Share what's on your mind..."
                className="flex-1 resize-none bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 p-2"
                value={input}
                rows={1}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); } }}
                disabled={isLoading}
              />
               <Button type="button" variant="ghost" size="icon" onClick={toggleRecording} disabled={isLoading}>
                    {isRecording ? <Square className="text-red-500 fill-red-500" /> : <Mic />}
                    <span className="sr-only">{isRecording ? 'Stop recording' : 'Start recording'}</span>
                </Button>
              <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                <Send />
              </Button>
            </form>
          )}
          <p className="text-xs text-center text-muted-foreground pt-2">
            Aura is a wellness guide and not a medical professional. If you are in crisis, please seek immediate help.
          </p>
        </div>
      </div>
    </div>
  );
}
