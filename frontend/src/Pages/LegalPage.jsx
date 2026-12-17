import React from "react";
import { Link } from "react-router-dom";
import Layout from "../Layout/Layout";

const documents = {
  terms: {
    eyebrow: "Legal",
    title: "Terms & Conditions",
    intro: "These terms explain the basic rules for using FreeEducation and its learning services.",
    sections: [
      ["Using this website", "You may browse courses, create an account, and use the learning features for lawful purposes. Keep your account details secure and provide accurate information."],
      ["Courses and access", "Course content is provided for personal learning. Access may depend on enrollment, payment, or account status. Please do not copy, resell, or redistribute course materials without permission."],
      ["Payments", "Prices and included features are shown during checkout. Payments are processed through the payment provider presented at checkout; their terms also apply."],
      ["Accounts and security", "You are responsible for activity on your account. Contact us if you believe your account has been accessed without permission."],
      ["Changes and contact", "We may update these terms as the service changes. For questions, please use our contact page."]
    ]
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    intro: "This policy describes the information FreeEducation uses to provide and improve your learning experience.",
    sections: [
      ["Information you provide", "When you register, contact us, or use the platform, we may collect details such as your name, email address, account credentials, and messages."],
      ["How information is used", "We use account information to provide course access, process purchases, respond to support requests, protect the service, and communicate important account updates."],
      ["Payments and service providers", "Payment details are handled by the payment provider shown at checkout. We use service providers to host the platform and support its features."],
      ["Security and retention", "We take reasonable steps to protect information and keep it only as long as needed to provide the service, meet legal requirements, and resolve disputes."],
      ["Your choices", "You can update some account details in your profile or contact us with a privacy question or request."]
    ]
  },
  refund: {
    eyebrow: "Help center",
    title: "Refund & Cancellation",
    intro: "Review the cancellation and refund information that applies to purchases made through FreeEducation.",
    sections: [
      ["Before you purchase", "Please review the course description, included content, and price before completing checkout."],
      ["Requesting help", "If you have a payment or access issue, contact us with the email used at checkout and any relevant transaction details. Never send full card or banking credentials."],
      ["Refund eligibility", "Refund eligibility depends on the specific course offer and applicable law. Any offer-specific refund terms shown during checkout take priority."],
      ["Processing", "Approved refunds are returned through the original payment method. Processing times depend on your bank or payment provider."],
      ["Contact support", "Use our contact page to ask about a purchase, cancellation, or refund request."]
    ]
  }
};

export default function LegalPage({ type }) {
  const page = documents[type];
  return (
    <Layout>
      <main className="min-h-screen bg-[#080b12] px-5 py-14 text-white sm:px-8">
        <article className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">{page.eyebrow}</p>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl">{page.title}</h1>
          <p className="mt-5 border-b border-slate-800 pb-8 text-base leading-7 text-slate-400">{page.intro}</p>
          <div className="divide-y divide-slate-800">
            {page.sections.map(([heading, body]) => (
              <section key={heading} className="py-7">
                <h2 className="text-lg font-semibold text-slate-100">{heading}</h2>
                <p className="mt-3 leading-7 text-slate-400">{body}</p>
              </section>
            ))}
          </div>
          <Link to="/contact" className="mt-4 inline-flex rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500">Contact us</Link>
        </article>
      </main>
    </Layout>
  );
}
