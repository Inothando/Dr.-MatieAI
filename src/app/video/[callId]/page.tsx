
"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Mic, MicOff, Video, VideoOff, PhoneOff, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuth } from '@/firebase';
import { getTwilioToken } from '@/lib/twilio-actions';
import VideoSDK, { Room } from 'twilio-video';

const VideoCallPage = () => {
  const params = useParams();
  const callId = params.callId as string;
  const { toast } = useToast();
  const { user } = useAuth();

  const [hasPermissions, setHasPermissions] = useState(false);
  const [isInLobby, setIsInLobby] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedMic, setSelectedMic] = useState<string>('');
  const [selectedCam, setSelectedCam] = useState<string>('');
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const roomRef = useRef<Room | null>(null);

  const getDevices = useCallback(async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audio = devices.filter(device => device.kind === 'audioinput');
      const video = devices.filter(device => device.kind === 'videoinput');
      setAudioDevices(audio);
      setVideoDevices(video);
      if (audio.length > 0 && !selectedMic) setSelectedMic(audio[0].deviceId);
      if (video.length > 0 && !selectedCam) setSelectedCam(video[0].deviceId);
      setHasPermissions(true);
    } catch (error) {
      console.error('Error enumerating devices:', error);
      setHasPermissions(false);
      toast({
        variant: 'destructive',
        title: 'Device Access Denied',
        description: 'Please allow camera and microphone access to join the call.',
      });
    }
  }, [selectedMic, selectedCam, toast]);

  const startLocalStream = useCallback(async (micId?: string, camId?: string) => {
    try {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
  
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: camId ? { exact: camId } : undefined },
        audio: { deviceId: micId ? { exact: micId } : undefined },
      });
  
      localStreamRef.current = stream;
  
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error starting local stream:', error);
      setHasPermissions(false);
    }
  }, []);

  useEffect(() => {
    getDevices();
  }, [getDevices]);

  useEffect(() => {
    if (hasPermissions && (selectedCam || selectedMic)) {
      startLocalStream(selectedMic, selectedCam);
    }
  }, [hasPermissions, selectedCam, selectedMic, startLocalStream]);

  useEffect(() => {
    // Cleanup function to disconnect from room and stop media tracks
    return () => {
      roomRef.current?.disconnect();
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleJoinCall = async () => {
    if (!hasPermissions || !user || !callId) {
        toast({
            variant: 'destructive',
            title: 'Cannot Join Call',
            description: 'Permissions, user login, and a call ID are required.',
        });
        return;
    }
    
    setIsInLobby(false);
    toast({ title: "Joining Call...", description: "Connecting to the secure video room." });

    try {
        const token = await getTwilioToken(user.uid, callId);
        
        const room = await VideoSDK.connect(token, {
            name: callId,
            audio: { deviceId: selectedMic },
            video: { deviceId: selectedCam },
        });

        roomRef.current = room;

        room.localParticipant.tracks.forEach(publication => {
             if (localVideoRef.current && publication.track.kind === 'video') {
                localVideoRef.current.srcObject = new MediaStream([publication.track.mediaStreamTrack]);
            }
        });

        room.participants.forEach(participant => {
            participant.on('trackSubscribed', track => {
                if (remoteVideoRef.current) {
                    const mediaStream = new MediaStream();
                    mediaStream.addTrack(track);
                    remoteVideoRef.current.srcObject = mediaStream;
                }
            });
        });

        room.on('participantConnected', (participant) => {
            toast({ title: "Provider Joined", description: `${participant.identity} has joined the call.`});
            participant.tracks.forEach(publication => {
                if (publication.isSubscribed) {
                    const track = publication.track;
                     if (remoteVideoRef.current && track) {
                         const mediaStream = new MediaStream();
                         mediaStream.addTrack(track.mediaStreamTrack);
                         remoteVideoRef.current.srcObject = mediaStream;
                    }
                }
            });

            participant.on('trackSubscribed', track => {
                if (remoteVideoRef.current) {
                     const mediaStream = new MediaStream();
                     mediaStream.addTrack(track);
                     remoteVideoRef.current.srcObject = mediaStream;
                }
            });
        });

        room.on('participantDisconnected', (participant) => {
             toast({ title: "Provider Left", description: `${participant.identity} has left the call.`});
             if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = null;
             }
        });
        
        room.on('disconnected', () => {
            handleHangUp();
        });


    } catch (error) {
        console.error("Error joining Twilio room:", error);
        toast({ variant: 'destructive', title: "Connection Failed", description: "Could not connect to the video room." });
        setIsInLobby(true);
    }
  };
  
  const toggleMute = () => {
     if (roomRef.current) {
        roomRef.current.localParticipant.audioTracks.forEach(publication => {
            if (isMuted) {
                publication.track.enable();
            } else {
                publication.track.disable();
            }
        });
        setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (roomRef.current) {
        roomRef.current.localParticipant.videoTracks.forEach(publication => {
            if (isVideoOff) {
                publication.track.enable();
            } else {
                publication.track.disable();
            }
        });
        setIsVideoOff(!isVideoOff);
    }
  };
  
  const handleHangUp = () => {
    roomRef.current?.disconnect();
    roomRef.current = null;
    if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = null;
    }
    setIsInLobby(true);
    startLocalStream(selectedMic, selectedCam);
    toast({ title: "Call Ended" });
  };


  if (isInLobby) {
    return (
      <div className="container mx-auto max-w-4xl py-12 px-4">
        <Card className="bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-2xl">Video Call Lobby</CardTitle>
            <CardDescription>Check your devices before joining the call for room: {callId}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-black rounded-lg p-4 min-h-[300px] flex items-center justify-center">
                 <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-auto rounded-md" />
            </div>

             {!hasPermissions && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Action Required</AlertTitle>
                    <AlertDescription>
                        Please grant camera and microphone permissions in your browser to proceed.
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Microphone</label>
                <Select value={selectedMic} onValueChange={setSelectedMic} disabled={!hasPermissions}>
                  <SelectTrigger><SelectValue placeholder="Select Microphone" /></SelectTrigger>
                  <SelectContent>
                    {audioDevices.map(device => <SelectItem key={device.deviceId} value={device.deviceId}>{device.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Camera</label>
                 <Select value={selectedCam} onValueChange={setSelectedCam} disabled={!hasPermissions}>
                  <SelectTrigger><SelectValue placeholder="Select Camera" /></SelectTrigger>
                  <SelectContent>
                     {videoDevices.map(device => <SelectItem key={device.deviceId} value={device.deviceId}>{device.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <Button onClick={handleJoinCall} size="lg" className="w-full" disabled={!hasPermissions || !user}>
              Join Call
            </Button>
            {!user && <p className="text-sm text-center text-destructive">Please log in to join the call.</p>}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full h-[calc(100vh-80px)] bg-black text-white flex flex-col relative p-4">
        <div className="flex-1 relative grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-3 bg-neutral-900 rounded-lg flex items-center justify-center relative">
                 <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-contain rounded-md" />
                 <div className="absolute text-center">
                    <p className="text-muted-foreground">Waiting for the provider to join...</p>
                 </div>
            </div>

            <div className="absolute top-6 right-6 md:relative md:top-auto md:right-auto bg-neutral-800 rounded-lg w-48 h-36 md:w-full md:h-auto overflow-hidden shadow-lg border-2 border-neutral-700">
                <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
            </div>
        </div>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center justify-center gap-4 bg-neutral-900/80 backdrop-blur-sm p-3 rounded-full">
            <Button variant={isMuted ? "destructive" : "secondary"} size="icon" className="rounded-full w-14 h-14" onClick={toggleMute}>
                {isMuted ? <MicOff /> : <Mic />}
            </Button>
            <Button variant={isVideoOff ? "destructive" : "secondary"} size="icon" className="rounded-full w-14 h-14" onClick={toggleVideo}>
                {isVideoOff ? <VideoOff /> : <Video />}
            </Button>
            <Button variant="destructive" size="icon" className="rounded-full w-16 h-16" onClick={handleHangUp}>
                <PhoneOff />
            </Button>
        </div>
    </div>
  );
};

export default VideoCallPage;
