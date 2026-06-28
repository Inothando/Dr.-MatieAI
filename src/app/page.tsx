
"use client";

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const SmartHealthCheckup = dynamic(() => import('@/components/landing/smart-health-checkup').then(mod => mod.SmartHealthCheckup), { 
  loading: () => <Skeleton className="w-full h-[500px]" />,
  ssr: false 
});
const DonationSection = dynamic(() => import('@/components/landing/donation-section').then(mod => mod.DonationSection), {
  loading: () => <Skeleton className="w-full h-[100px]" />,
  ssr: false
});
const FeatureShowcase = dynamic(() => import('@/components/landing/feature-showcase').then(mod => mod.FeatureShowcase), { 
  loading: () => <Skeleton className="w-full h-[500px]" />,
  ssr: false 
});
const RiskBuddyPreview = dynamic(() => import('@/components/landing/risk-buddy-preview').then(mod => mod.RiskBuddyPreview), { 
  loading: () => <Skeleton className="w-full h-[500px]" />,
  ssr: false 
});
const Vision = dynamic(() => import('@/components/landing/vision').then(mod => mod.Vision), { 
  loading: () => <Skeleton className="w-full h-[300px]" />,
  ssr: false 
});
const JoinWaitlist = dynamic(() => import('@/components/landing/join-waitlist').then(mod => mod.JoinWaitlist), { 
  loading: () => <Skeleton className="w-full h-[300px]" />,
  ssr: false 
});


export default function Home() {
  return (
    <>
      <SmartHealthCheckup />
      <DonationSection />
      <FeatureShowcase />
      <RiskBuddyPreview />
      <Vision />
      <JoinWaitlist />
    </>
  );
}
