
"use client";

import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Heart } from "lucide-react";

export function DonationSection() {
    const [amount, setAmount] = useState("20.00");

    return (
        <section id="donate" className="w-full py-4">
            <div className="container mx-auto px-4 md:px-6">
                <div className="p-6 bg-card/80 backdrop-blur-sm border rounded-xl shadow-sm">
                    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Heart className="w-6 h-6 text-primary" />
                            <div>
                                <h2 className="font-semibold tracking-tighter">Support Our Mission</h2>
                                <p className="text-sm text-muted-foreground">
                                    Your gift helps make healthcare accessible to all.
                                </p>
                            </div>
                        </div>
                        <form name="PayFastDonateForm" action="https://payment.payfast.io/eng/process" method="post" target="_blank" className="flex items-center justify-center gap-2 w-full sm:w-auto">
                            {/* Hidden Fields */}
                            <input type="hidden" name="cmd" value="_paynow" />
                            <input type="hidden" name="receiver" value="27386289" />
                            <input type="hidden" name="return_url" value="https://drmatieai.online/thank-you" />
                            <input type="hidden" name="cancel_url" value="https://drmatieai.online/donate" />
                            <input type="hidden" name="item_name" maxLength={255} value="Donate To Save Lives" />
                            <input type="hidden" name="item_description" maxLength={255} value="Support Dr. MatieAI to save lives worldwide. Help make quality healthcare accessible to all, regardless of location or income. Donate from just 0.025USD (R5), every contribution saves lives." />

                            <label htmlFor="PayFastAmount" className="sr-only">Donation Amount (ZAR):</label>
                            <div className="relative w-full sm:w-auto">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-semibold text-muted-foreground text-sm">ZAR</span>
                                <Input
                                    required
                                    id="PayFastAmount"
                                    type="number"
                                    step=".01"
                                    name="amount"
                                    min="5.00"
                                    placeholder="20.00"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="text-center h-10 w-full sm:w-32 focus:animate-input-glow pl-10"
                                />
                            </div>
                            
                            <Button type="submit" className="w-full sm:w-auto px-4 h-10">
                                Donate
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}
