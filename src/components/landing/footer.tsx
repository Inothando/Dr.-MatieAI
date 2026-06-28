
import { Logo } from "@/components/logo";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Footer() {
  return (
    <footer className="relative z-10 bg-card border-t">
      <div className="container mx-auto px-4 md:px-6 py-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-2">
            <Logo />
            <p className="text-sm text-muted-foreground max-w-xs">
              Health without borders.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold">About Us</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p className="font-semibold text-foreground">
                Founder & CEO: Inothando Angela Mrawuzeli
              </p>
              <p>Supported by Stellenbosch University</p>
              <p>
                <a
                  href="mailto:contact@drmatieai.online"
                  className="hover:text-primary transition-colors"
                >
                  contact@drmatieai.online
                </a>
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold">Legal</h4>
            <nav className="flex flex-col space-y-1">
              <Dialog>
                <DialogTrigger asChild>
                  <button className="text-sm text-left text-muted-foreground hover:text-primary transition-colors">
                    Privacy Policy
                  </button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl">
                  <DialogHeader>
                    <DialogTitle>Dr.MatieAI™ (Pty) Ltd Privacy Policy</DialogTitle>
                  </DialogHeader>
                  <ScrollArea className="h-[70vh] pr-6">
                    <div className="prose prose-sm dark:prose-invert">
                        <p className="text-sm text-muted-foreground">Effective Date: September 2025</p>
                        <p>Dr.MatieAI™ (Pty) Ltd (“we,” “our,” or “us”) is committed to protecting the privacy, confidentiality, and security of all users (“you” or “user”) who access or interact with our application (the “App”) and services (collectively, the “Services”). This Privacy Policy explains in extensive detail how we collect, use, store, share, and safeguard your information, and outlines your rights and responsibilities regarding your personal, health, and usage data. By using the App, you acknowledge and agree to this Privacy Policy in its entirety.</p>
                        
                        <h3>1. Definitions</h3>
                        <ul>
                          <li><strong>1.1 Personal Data:</strong> Any information that identifies or can be used to identify a user, including name, email, login credentials, health data, lifestyle information, wearable data, lab results, and usage behavior.</li>
                          <li><strong>1.2 Health Data:</strong> Medical, lifestyle, and biometric information provided directly or indirectly by the user, including symptoms, lab results, medical history, and wearable device readings.</li>
                          <li><strong>1.3 AI Training Data:</strong> Data generated from user interactions with AI-powered features (Smart Health Check-Up™, Ask Dr.Matie™, Risk Radar™, Mind Care™, etc.) that may be used to improve algorithms, predictive models, and AI-driven recommendations.</li>
                          <li><strong>1.4 Verified Seller:</strong> Vendors in the Health Shop™ whose products have been validated through Dr.MatieAI™ internal verification processes. Verification badges indicate adherence to safety and quality standards but do not guarantee medical outcomes.</li>
                          <li><strong>1.5 Services:</strong> All Features, content, tools, AI systems, community interactions, Health Shop™, dashboards, notifications, and all related operations provided by Dr.MatieAI™.</li>
                        </ul>

                        <h3>2. Information We Collect</h3>
                        <ul>
                          <li><strong>2.1 Registration and Account Data:</strong> Name, email, username, password, and contact information. Demographic information, including age, gender, and location (optional).</li>
                          <li><strong>2.2 Health Information:</strong> Symptoms, lab results, medical history, lifestyle factors, medication records, wearable device data. Mental health input and Mind Care™ interactions.</li>
                          <li><strong>2.3 Usage Data:</strong> App interactions, navigation patterns, session times, clicks, search queries, feature engagement. Community interactions, Health Buddies™ posts, messaging, and forum activity.</li>
                          <li><strong>2.4 Health Shop™ Data:</strong> Browsing history, product views, purchases, preferences, ratings, and favorites. Verified seller engagement and product verification interactions.</li>
                          <li><strong>2.5 Notifications and Emergency SOS:</strong> Notification preferences, engagement with alerts, and emergency requests.</li>
                          <li><strong>2.6 Device and Technical Information:</strong> Device type, operating system, browser, IP address, location data (if enabled), and analytics data.</li>
                        </ul>

                        <h3>3. How We Use Your Information</h3>
                        <ul>
                            <li><strong>3.1 To Provide and Improve Services:</strong> Enable account access, manage features, and provide personalized App experiences. Analyze health data for AI-driven guidance, Risk Radar™ insights, and Mind Care™ recommendations. Improve App functionality, performance, and security.</li>
                            <li><strong>3.2 For AI Training and Optimization:</strong> User interactions and health inputs may be used to train AI models, enhance predictive algorithms, and refine recommendations. Data may be aggregated, anonymized, or pseudonymized for AI and analytics purposes.</li>
                            <li><strong>3.3 For Personalization and Targeting:</strong> Deliver tailored product recommendations in Health Shop™. Serve personalized advertisements based on engagement, preferences, and interactions with Features.</li>
                            <li><strong>3.4 For Community and Social Features:</strong> Facilitate Health Buddies™ connections, forum participation, and community engagement. Analyze community interactions to optimize user experience, improve moderation, and enhance safety.</li>
                            <li><strong>3.5 For Notifications, Alerts, and Emergency Features:</strong> Notify users about health trends, risk alerts, new AI insights, and personalized recommendations. Facilitate Emergency SOS requests and provide guidance in urgent situations.</li>
                            <li><strong>3.6 For Legal Compliance and Safety:</strong> Detect, prevent, or investigate fraudulent, illegal, or unauthorized activity. Comply with applicable laws, regulations, and government requests.</li>
                        </ul>

                        <h3>4. Data Sharing and Disclosure</h3>
                        <ul>
                            <li><strong>4.1 Healthcare Providers:</strong> Health information may be shared with healthcare professionals when users book appointments or request professional guidance.</li>
                            <li><strong>4.2 Third-Party Service Providers:</strong> Data may be shared with vendors and partners necessary for app functionality, analytics, AI development, hosting (e.g., Firebase), and payment processing.</li>
                            <li><strong>4.3 Business Transfers:</strong> In the event of mergers, acquisitions, or asset sales, user data may be transferred as part of the transaction.</li>
                            <li><strong>4.4 Legal Obligations:</strong> Data may be disclosed to comply with laws, legal processes, or governmental requests.</li>
                            <li><strong>4.5 No Sale of Personal or Health Data:</strong> Dr.MatieAI™ (Pty) Ltd does not sell users’ personal or health information to third parties.</li>
                        </ul>

                        <h3>5. Data Retention</h3>
                        <ul>
                            <li><strong>5.1 Retention Periods:</strong> Personal and health data are retained for as long as necessary to provide services, fulfill legal obligations, improve AI models, and maintain records of transactions.</li>
                            <li><strong>5.2 Deletion Requests:</strong> Users may request deletion of personal or health data by contacting contact@drmatieai.online. Certain data may be retained as required by law, dispute resolution, or legitimate business purposes.</li>
                        </ul>

                        <h3>6. Security of Your Information</h3>
                        <ul>
                            <li><strong>6.1 Technical Measures:</strong> Dr.MatieAI™ (Pty) Ltd implements industry-standard security measures including encryption, access controls, and secure storage protocols.</li>
                            <li><strong>6.2 User Responsibility:</strong> Users must protect their login credentials, device security, and ensure privacy when sharing sensitive health data.</li>
                            <li><strong>6.3 Data Breach Procedures:</strong> In the unlikely event of a security breach, Dr.MatieAI™ (Pty) Ltd will notify affected users promptly and take remedial action to mitigate risks.</li>
                        </ul>

                        <h3>7. Cookies, Analytics, and Tracking</h3>
                        <ul>
                            <li><strong>7.1 Cookies and Tracking Technologies:</strong> Cookies, local storage, and similar technologies may be used for functionality, analytics, personalization, and advertising.</li>
                            <li><strong>7.2 Analytics Services:</strong> Firebase and other analytics platforms may collect data to optimize AI, track engagement, and improve app performance.</li>
                            <li><strong>7.3 User Control:</strong> Users can manage cookie and tracking preferences via device or browser settings.</li>
                        </ul>

                        <h3>8. Rights of Users</h3>
                        <ul>
                            <li><strong>8.1 Access and Correction:</strong> Users may request access to, and correction of, their personal and health data at any time.</li>
                            <li><strong>8.2 Data Portability:</strong> Users may request a copy of their data in a structured, machine-readable format.</li>
                            <li><strong>8.3 Consent Withdrawal:</strong> Users may withdraw consent for data processing for AI training, personalized advertising, or other purposes, by contacting contact@drmatieai.online.</li>
                        </ul>

                        <h3>9. Children’s Privacy</h3>
                        <p>The App is not intended for users under the age of 13. We do not knowingly collect personal or health data from children under 13 without parental consent. Parents or guardians may contact contact@drmatieai.online for inquiries or to request deletion of a child’s data.</p>

                        <h3>10. International Use</h3>
                        <p>Dr.MatieAI™ may be accessed globally. Users acknowledge that their data may be transferred and processed in countries with different privacy laws. By using the App, users consent to international data transfers.</p>

                        <h3>11. Data for AI and Feature Optimization</h3>
                        <ul>
                            <li><strong>11.1 AI Training:</strong> User-provided health information, behavior, and interaction data may be used to train AI models for improved recommendations, risk assessments, and personalized guidance.</li>
                            <li><strong>11.2 Feature Development:</strong> Aggregated and anonymized data may be analyzed to optimize app features, usability, and community engagement.</li>
                            <li><strong>11.3 Advertising Optimization:</strong> Data may be processed to deliver relevant product ads, Health Shop™ recommendations, and personalized notifications.</li>
                        </ul>

                        <h3>12. Health Shop™ and Verified Sellers</h3>
                        <ul>
                            <li><strong>12.1 Product Verification:</strong> Verified Sellers are indicated with a badge to signify internal compliance, quality, and safety checks.</li>
                            <li><strong>12.2 Purchases and Data:</strong> Purchases, preferences, and engagement may be analyzed to improve AI suggestions and provide personalized offers.</li>
                            <li><strong>12.3 Liability Limitation:</strong> Dr.MatieAI™ (Pty) Ltd is not responsible for product outcomes, efficacy, or disputes with sellers.</li>
                        </ul>

                        <h3>13. Community and Social Features</h3>
                        <ul>
                            <li><strong>13.1 Health Buddies™:</strong> Community features allow users to interact, share experiences, and provide peer support.</li>
                            <li><strong>13.2 Content Responsibility:</strong> Users are responsible for all content shared. Dr.MatieAI™ (Pty) Ltd is not liable for disputes, misinformation, or adverse outcomes from community interactions.</li>
                            <li><strong>1.3 Moderation:</strong> Dr.MatieAI™ (Pty) Ltd may monitor, remove, or moderate content to ensure compliance with policies and maintain a safe environment.</li>
                        </ul>

                        <h3>14. Emergency SOS and Mind Care™</h3>
                        <ul>
                            <li><strong>14.1 Emergency Assistance:</strong> Emergency SOS feature provides immediate access to alerts and support. Data may be shared with emergency contacts or services as needed.</li>
                            <li><strong>14.2 Mind Care™ Support:</strong> Mind Care™ provides mental health resources and AI-driven guidance. Users must consult licensed professionals for serious mental health issues.</li>
                        </ul>

                        <h3>15. Changes to Privacy Policy</h3>
                        <p>Dr.MatieAI™ (Pty) Ltd may update this Privacy Policy at any time. Changes are effective immediately upon posting in the App. Users are encouraged to review the Privacy Policy regularly.</p>

                        <h3>16. Contact Information</h3>
                        <p>For questions, concerns, or requests regarding this Privacy Policy, users may contact: <a href="mailto:contact@drmatieai.online">contact@drmatieai.online</a></p>
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
              <Dialog>
                <DialogTrigger asChild>
                   <button className="text-sm text-left text-muted-foreground hover:text-primary transition-colors">
                    Terms of Service
                  </button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl">
                  <DialogHeader>
                    <DialogTitle>Dr.MatieAI™ (Pty) Ltd Terms of Service</DialogTitle>
                  </DialogHeader>
                   <ScrollArea className="h-[70vh] pr-6">
                    <div className="prose prose-sm dark:prose-invert">
                        <p className="text-sm text-muted-foreground">Effective Date: September 2025</p>
                        <p>Welcome to Dr.MatieAI™ (Pty) Ltd (“we,” “our,” or “us”). By accessing or using the Dr.MatieAI™ application (the “App”), including all web-based and mobile versions, software, tools, content, and services provided by or through Dr.MatieAI™ (collectively, the “Services”), you agree to be bound by these Terms of Service (“Terms”) in their entirety. These Terms constitute a legally binding agreement between you, the user, and Dr.MatieAI™ (Pty) Ltd, governing your access, use, interactions, data, and engagement with the App. If you do not agree with any provision of these Terms, you are strictly prohibited from accessing or using the App in any manner.</p>
                        
                        <h3>1. Definitions and Interpretations</h3>
                        <h4>1.1 App</h4><p>Refers to the Dr.MatieAI™ application, including all current and future web and mobile versions, software, AI modules, dashboards, notifications, Health Shop™, community tools, and all associated Services.</p>
                        <h4>12 User</h4><p>Any individual, entity, or organization accessing or using the App, whether registered or unregistered, temporary or permanent.</p>
                        <h4>1.3 Features</h4><p>All functionalities and services available within the App, including but not limited to: Smart Health Check-Up™, Ask Dr.Matie™, Risk Radar™, Mind Care™, My Dashboard, Health Buddies™, Emergency SOS, Easy Booking™, Find Doctors, Health Shop™ (including verified and unverified sellers), Health Trends, Notifications, alerts, reminders, and other AI-generated or user-interactive tools.</p>
                        <h4>1.4 Verified Seller</h4><p>A vendor in the Health Shop™ who has undergone an internal verification process conducted by Dr.MatieAI™ to indicate compliance with safety, quality, and authenticity standards. Verified Sellers are indicated by a badge within the App.</p>
                        <h4>1.5 Personal Data</h4><p>Any data that can identify or relate to a user, including but not limited to: names, email addresses, login credentials, health information, lifestyle data, wearable data, medical history, laboratory results, and user interactions with App Features.</p>
                        <h4>1.6 AI Training Data</h4><p>Data collected through user inputs, interactions with AI tools, and engagement with App Features that may be used to train, optimize, and enhance the AI systems, predictive models, and recommendation algorithms of the App.</p>
                        <h4>1.7 Services</h4><p>All features, functionalities, content, tools, AI models, data collection processes, and operations offered through Dr.MatieAI™, now or in the future.</p>

                        <h3>2. User Accounts and Eligibility</h3>
                        <h4>2.1 Account Creation and Accuracy</h4><ul><li>Users may be required to create an account to access specific Features of the App.</li><li>All information provided must be accurate, current, and complete. Users must update their information promptly to maintain accuracy.</li></ul>
                        <h4>2.2 Account Security</h4><ul><li>Users are fully responsible for safeguarding their account credentials, including passwords, usernames, and multi-factor authentication codes.</li><li>Users are responsible for all activities conducted under their accounts.</li><li>Any unauthorized account use must be reported immediately to contact@drmatieai.online.</li></ul>
                        <h4>2.3 Eligibility</h4><ul><li>The App is not intended for children under 13 years of age.</li><li>Users under 18 years of age must obtain parental or guardian consent to use the App.</li><li>By using the App, you confirm that you have the legal capacity to enter into binding contracts with Dr.MatieAI™ (Pty) Ltd.</li></ul>
                        <h4>2.4 Account Termination</h4><ul><li>Dr.MatieAI™ (Pty) Ltd reserves the right to suspend or terminate accounts for violations of these Terms, illegal activities, security breaches, misuse of the App, or any conduct deemed harmful to the App, its users, or operations.</li><li>Users may also voluntarily close their accounts by contacting contact@drmatieai.online, understanding that doing so will terminate access to all Features and data.</li></ul>
                        <h4>2.5 Responsibility for Account Activity</h4><p>Users are solely responsible for all content, communications, submissions, and interactions originating from their accounts, including posts, messages, AI queries, and Health Shop™ transactions.</p>
                        
                        <h3>3. Acceptable Use and Prohibited Conduct</h3>
                        <h4>3.1 General Acceptable Use</h4><ul><li>Users shall use the App only for lawful purposes.</li><li>Users shall act in good faith, respecting the rights, privacy, and safety of other users and the integrity of the App.</li></ul>
                        <h4>3.2 Prohibited Conduct</h4><p>Users are expressly prohibited from:</p><ul><li>Harassing, intimidating, threatening, or bullying other users.</li><li>Posting content that is false, misleading, illegal, defamatory, obscene, or harmful.</li><li>Attempting unauthorized access to accounts, systems, data, or AI models.</li><li>Reverse engineering, decompiling, or manipulating the App’s software, algorithms, or AI.</li><li>Using the App to distribute malware, viruses, or harmful scripts.</li><li>Engaging in commercial or monetization activities without written consent.</li><li>Exploiting App Features for fraudulent or malicious purposes.</li></ul>
                        <h4>3.3 Community Features</h4><ul><li>Health Buddies™, forums, and community boards contain user-generated content.</li><li>Dr.MatieAI™ (Pty) Ltd is not liable for user behavior, misinformation, disputes, or consequences arising from community interactions.</li></ul>
                        <h4>3.4 AI Features Usage</h4><ul><li>AI-powered Features, including Smart Health Check-Up™, Ask Dr.Matie™, Risk Radar™, and Mind Care™, are strictly informational and educational.</li><li>Users must consult licensed healthcare professionals for medical diagnosis, treatment, or emergencies.</li><li>AI recommendations do not guarantee accuracy, suitability, or outcomes. Users assume full responsibility for decisions made based on AI guidance.</li></ul>

                        <h3>4. Health Shop™ and Verified Sellers</h3>
                        <h4>4.1 Product Availability</h4><p>Health Shop™ may offer supplements, wellness products, and health services from multiple vendors. Availability is subject to location, inventory, and other factors.</p>
                        <h4>4.2 Verified Sellers</h4><p>Verified Sellers are vetted according to internal quality, safety, and compliance standards.</p><p>Verification badges indicate compliance but do not guarantee medical results, efficacy, or suitability.</p>
                        <h4>4.3 User Responsibility</h4><p>Users must review product information, warnings, and instructions before purchase or use.</p><p>Purchases are at the user’s own risk.</p>
                        <h4>4.4 Data Use in Shopping</h4><p>User interactions with Health Shop™ may be used to: Provide personalized product recommendations, enhance AI predictive models and guidance, and deliver personalized and targeted advertisements.</p>
                        <h4>4.5 Liability Limitation</h4><p>Dr.MatieAI™ (Pty) Ltd is not responsible for adverse effects, outcomes, or disputes related to Health Shop™ products, including those from verified sellers.</p>

                        <h3>5. Data Collection, Usage, and AI Training</h3>
                        <h4>5.1 Information Collected</h4><ul><li>Personal information: name, email, login credentials.</li><li>Health data: symptoms, medical history, lab results, wearable device data.</li><li>Usage data: interactions, session times, clicks, device information.</li><li>Community data: posts, messages, interactions.</li><li>Health Shop™ interactions, purchases, and favorites.</li><li>Notifications and Emergency SOS engagement.</li></ul>
                        <h4>5.2 Purposes of Data Use</h4><ul><li>Provide personalized AI-driven guidance and health insights.</li><li>Facilitate bookings and healthcare provider connections.</li><li>Train and optimize AI models and predictive algorithms.</li><li>Improve App functionality, features, and performance.</li><li>Deliver personalized advertisements and product recommendations.</li></ul>
                        <h4>5.3 Processing on Firebase</h4><p>Data may be processed securely across Firebase and related services to enhance AI models, app functionality, and the user experience.</p>
                        <h4>5.4 Data Sharing</h4><p>Dr.MatieAI™ (Pty) Ltd does not sell personal or health data. Data may be shared with: healthcare providers for appointments and medical guidance, third-party service providers necessary for app operations, and legal authorities as required by law.</p>
                        <h4>5.5 User Rights</h4><p>Users may access, correct, or request deletion of personal and health data, and withdraw consent at any time via contact@drmatieai.online.</p>

                        <h3>6. Disclaimers and Limitations of Liability</h3>
                        <h4>6.1 Medical Disclaimer</h4><p>All guidance is informational. AI tools do not replace professional medical care.</p>
                        <h4>6.2 Limitations of Liability</h4><p>Dr.MatieAI™ (Pty) Ltd is not liable for: Health outcomes or consequences from AI recommendations, user interactions in community features, Health Shop™ purchases (including from verified sellers), or loss, damage, or disruptions from technical failures, cyberattacks, or third-party services.</p>
                        <h4>6.3 No Warranty</h4><p>The App is provided “as is,” without warranties of any kind. Accuracy, availability, and uninterrupted service are not guaranteed.</p>

                        <h3>7. Intellectual Property</h3>
                        <h4>7.1 Ownership</h4><p>All App content, AI outputs, software, trademarks, logos, and designs belong to Dr.MatieAI™ (Pty) Ltd.</p>
                        <h4>7.2 Restrictions</h4><p>Users may not copy, distribute, reproduce, or create derivative works without written consent.</p>
// ... (rest of content)
                        <h4>7.3 AI Outputs</h4><p>AI-generated guidance, responses, and content remain the intellectual property of Dr.MatieAI™ (Pty) Ltd.</p>

                        <h3>8. Termination and Account Closure</h3>
                        <h4>8.1 Termination by Dr.MatieAI™ (Pty) Ltd</h4><p>Accounts may be suspended or terminated for violations, misuse, or security threats.</p>
                        <h4>8.2 User Termination</h4><p>Users may close accounts via contact@drmatieai.online.</p>
                        <h4>8.3 Effect of Termination</h4><p>Termination revokes all access to Features, data, and AI tools.</p>

                        <h3>9. Governing Law and Dispute Resolution</h3>
                        <h4>9.1 Governing Law</h4><p>These Terms are governed by the laws of South Africa.</p>
                        <h4>9.2 Dispute Resolution</h4><p>Users agree to attempt informal resolution first. Unresolved disputes may proceed to arbitration or courts in South Africa.</p>

                        <h3>10. Cookies, Analytics, and Third-Party Services</h3>
                        <h4>10.1 Cookies and Tracking</h4><p>Cookies may be used for functionality, analytics, AI training, and personalized advertising.</p>
                        <h4>10.2 Third-Party Services</h4><p>Firebase and payment processors may handle user data according to their policies.</p>
                        <h4>10.3 User Control</h4><p>Users may manage cookies and data sharing through device or browser settings.</p>

                        <h3>11. Force Majeure</h3>
                        <p>Dr.MatieAI™ (Pty) Ltd is not liable for interruptions caused by events beyond reasonable control, including natural disasters, cyberattacks, internet outages, or government actions.</p>

                        <h3>12. Indemnity</h3>
                        <p>Users agree to indemnify and hold harmless Dr.MatieAI™ (Pty) Ltd, its affiliates, and employees against claims, damages, or losses arising from user actions, misuse, or violations of these Terms.</p>

                        <h3>13. Miscellaneous Provisions</h3>
                        <h4>13.1 Severability</h4><p>Invalid provisions do not affect the validity of remaining clauses.</p>
                        <h4>13.2 Entire Agreement</h4><p>These Terms constitute the full agreement between users and Dr.MatieAI™ (Pty) Ltd.</p>
                        <h4>13.3 Waiver</h4><p>Failure to enforce a provision does not waive Dr.MatieAI™ (Pty) Ltd’s rights.</p>
                        
                        <h3>14. Contact Information</h3>
                        <p>For any inquiries or issues, contact <a href="mailto:contact@drmatieai.online">contact@drmatieai.online</a>.</p>
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
              
              <Dialog>
                <DialogTrigger asChild>
                    <p className="text-sm text-muted-foreground pt-2 cursor-pointer hover:text-primary transition-colors">
                        © {new Date().getFullYear()} Dr. MatieAI™ (Pty) Ltd (Reg No: 2025/881249/07). All Rights Reserved.
                    </p>
                </DialogTrigger>
                <DialogContent className="max-w-2xl text-card-foreground p-0 border-0">
                  <div className="relative p-8 rounded-lg bg-gradient-to-tr from-primary/10 via-background to-accent/10">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold">Intellectual Property Notice</DialogTitle>
                    </DialogHeader>
                    <div className="mt-4 space-y-4 text-sm text-foreground/80">
                      <p>© {new Date().getFullYear()} Dr. MatieAI™ (Pty) Ltd (Reg No: 2025/881249/07). All Rights Reserved.</p>
                      <p>Dr. MatieAI™ (Pty) Ltd, including all logos, branding, trademarks, service marks, designs, text, graphics, software code, features, and content, is the exclusive property of Dr. MatieAI™ (Pty) Ltd (the Company).</p>
                      <p>No part of this application, website, or its content may be copied, reproduced, distributed, modified, republished, displayed, transmitted, or otherwise exploited for any commercial or non-commercial purpose without express written permission from the Company.</p>
                      <p>“Dr. MatieAI™” and associated feature names (including but not limited to Smart Health Check-Up™, Risk Radar™, Ask Dr. Matie™, Easy Booking™, Health Buddies™, Mind Care™, and Health Shop™) are proprietary features of Dr. MatieAI™ (Pty) Ltd and may not be used, imitated, or replicated in any form without prior authorization.</p>
                      <p>Unauthorized use of this application or its intellectual property may result in legal action, including civil and criminal penalties, under applicable copyright, trademark, and intellectual property laws.</p>
                      <p className="font-semibold">All content and features are protected under South African and international copyright, trademark, and intellectual property laws. Violators will be prosecuted to the fullest extent permissible by law.</p>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}

    