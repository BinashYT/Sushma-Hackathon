"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function TermsPage() {
    const { lang } = useT();
    const nepali = lang === "ne";

    return (
        <div className="mx-auto max-w-3xl px-4 py-14">
            <div className="rounded-[14px] border border-[#E8DED5] bg-white p-6 md:p-10">
                <p className="mb-2 text-sm font-bold uppercase tracking-[0.14em] text-[#DC143C]">
                    {nepali ? "कानुनी सर्तहरू" : "Legal terms"}
                </p>
                <h1 className="text-3xl font-bold md:text-4xl">
                    {nepali ? "नियम तथा सर्तहरू" : "Terms and Conditions"}
                </h1>
                <p className="mt-3 text-sm text-[#68737F]">
                    {nepali
                        ? "प्रभावी मिति: २७ डिसेम्बर २०२६"
                        : "Effective date: December 27, 2026"}
                </p>

                {nepali ? (
                    <div className="mt-8 grid gap-7 leading-7">
                        <section>
                            <h2 className="text-xl font-bold">१. स्वीकार्यता</h2>
                            <p>Cyber Chautari प्रयोग गरेर तपाईं यी नियम तथा सर्तहरू पालन गर्न सहमत हुनुहुन्छ। सहमत नभएमा खाता सिर्जना नगर्नुहोस् वा साइट प्रयोग नगर्नुहोस्।</p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold">२. जिम्मेवार प्रयोग</h2>
                            <p>तपाईं सत्य, सटीक र आवश्यक विवरण मात्र प्रदान गर्नुहुने, अरूको हानि नहुने चेतावनी साझा गर्नुहुने, र कानुन उल्लङ्घन गर्ने वा अपमानजनक सामग्री प्रकाशित नगर्न सहमत हुनुहुन्छ।</p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold">३. खाता सुरक्षा</h2>
                            <p>तपाईं आफ्नो लगइन प्रमाण सुरक्षित राख्न जिम्मेवार हुनुहुन्छ। अनधिकृत प्रयोग थाहा भए तुरुन्त सूचित गर्नुहोस्। हामी खाता सुरक्षा कायम राख्न उचित उपायहरू प्रयोग गर्छौं।</p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold">४. गोपनीयता र डेटा</h2>
                            <p>खाता बनाउन दिइएको जानकारी प्रविधि सञ्चालन, सुरक्षा र समुदायका लागि उपयुक्त सेवा प्रदान गर्न प्रयोग हुन सक्छ। संवेदनशील वा अरूको व्यक्तिगत डेटा अनावश्यक रूपमा साझा नगर्नुहोस्।</p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold">५. स्वीकृत सामग्री र नियन्त्रण</h2>
                            <p>हामी समुदायको सुरक्षा र कानुन पालना गर्न सामग्री हटाउन, सामग्री सीमित गर्न वा खाता निलम्बन गर्न सक्छौं। झुटो रिपोर्ट वा दुरुपयोगले खाता प्रतिबन्ध हुन सक्छ।</p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold">६. अस्वीकरण</h2>
                            <p>Cyber Chautari सूचना साझा गर्ने मंच हो; यो कानुनी वा आपतकालीन सल्लाह होइन। आपतकालीन अवस्था वा धम्की भए स्थानीय पुलिस वा सम्बन्धित सरकारी निकायलाई सम्पर्क गर्नुहोस्।</p>
                        </section>
                    </div>
                ) : (
                    <div className="mt-8 grid gap-7 leading-7">
                        <section>
                            <h2 className="text-xl font-bold">1. Acceptance</h2>
                            <p>By using Cyber Chautari, you agree to follow these Terms and Conditions. If you do not agree, do not create an account or use the service.</p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold">2. Responsible use</h2>
                            <p>You must provide accurate and truthful information, share warnings only when you have a legitimate basis, and must not publish unlawful, abusive, fraudulent, or deliberately misleading content.</p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold">3. Account security</h2>
                            <p>You are responsible for protecting your login credentials and for activity performed through your account. Notify us promptly if you believe your account has been compromised.</p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold">4. Privacy and data</h2>
                            <p>Account information may be used to operate the service, protect users, maintain security, and provide community features. Do not unnecessarily share another person&apos;s sensitive personal data.</p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold">5. Content and enforcement</h2>
                            <p>We may remove content, limit service, or suspend accounts to protect the community or comply with law. Repeated abuse, impersonation, or knowingly false reports may result in access restrictions.</p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold">6. Disclaimer</h2>
                            <p>Cyber Chautari is an information-sharing platform, not legal, emergency, or professional advice. For immediate danger or threats, contact local police or the appropriate emergency authority.</p>
                        </section>
                    </div>
                )}

                <Link
                    href="/signup"
                    className="button-ocean mt-9 inline-flex min-h-12 items-center justify-center px-5 font-bold"
                >
                    {nepali ? "खाता दर्तामा फर्कनुहोस्" : "Return to sign up"}
                </Link>
            </div>
        </div>
    );
}
