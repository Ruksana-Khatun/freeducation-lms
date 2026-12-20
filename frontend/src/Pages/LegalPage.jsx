import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiMail } from "react-icons/fi";
import Layout from "../Layout/Layout";

const documents = {
  terms: {
    title: "Terms & Conditions",
    intro: "These terms describe how to use FreeEducation, access courses and make purchases on the platform.",
    sections: [
      ["Using FreeEducation", "By using the platform, you agree to use it lawfully and respect these terms. If you do not agree, please stop using the service."],
      ["Your account", "Provide accurate information when creating an account and keep your sign-in details private. Contact us if you believe someone else has used your account."],
      ["Courses and access", "Course pages describe the available lessons and included materials. Access depends on the course and your enrollment or purchase. Availability may change as courses are updated."],
      ["Learning materials", "Course videos, documents and other materials are for your personal learning. Do not reproduce, resell or share them without permission from the relevant rights holder."],
      ["Purchases and refunds", "Review the course price and details before paying. The payment provider may have separate checkout terms. For cancellation and refund requests, read our Refund & Cancellation policy."],
      ["Community participation", "When posting in lesson discussions, keep comments relevant and respectful. Do not share another person’s private information or material you do not have permission to post."],
      ["Changes and questions", "We may revise these terms as the platform changes. The updated text will appear on this page. Contact us if you have questions about these terms. Your applicable statutory rights remain unaffected."],
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro: "Learn what information FreeEducation uses when you create an account, study, purchase a course or contact us.",
    sections: [
      ["Information we collect", "We use account details you provide, such as your name and email, along with information about enrollments, lesson progress, notes, bookmarks, quiz attempts and certificates. We also receive messages you send through the contact form."],
      ["How we use it", "We use this information to manage your account, provide course access, remember learning activity, issue certificates, respond to requests and operate the platform."],
      ["Payments and providers", "When you purchase a course, the payment provider handles checkout information. We retain payment records needed to manage purchases and access. Service providers may process information to deliver platform services."],
      ["Cookies and local storage", "The platform uses browser storage and session information for features such as staying signed in and remembering notification preferences. You can manage browser storage in your browser settings. Some features may stop working if it is disabled."],
      ["Sharing and retention", "We share information where needed to provide services or meet legal obligations. We retain information for as long as needed for the relevant purpose, including handling purchases and resolving requests."],
      ["Your choices and requests", "Contact us to ask about access, correction or deletion of your personal information. We may need to verify the request and retain certain records where required by law."],
      ["Policy updates", "We may update this policy as our services change. Please check this page for the current version or contact us with a privacy question."],
    ],
  },
  refund: {
    title: "Refund & Cancellation",
    intro: "Find out how to request help with a course purchase, cancellation or refund.",
    sections: [
      ["Digital Course Purchases – No Refund Policy", "All our courses are digital products and are non-refundable. Once a course has been purchased, we do not offer refunds under any circumstances unless explicitly mentioned.\n\nTo help you make an informed decision:\n• Most courses offer free sample videos for preview.\n• Check out the free courses."],
      ["No Refunds on Sale or Discounted Courses", "Courses purchased at a discounted price or during special sales are not eligible for refunds under any condition. Nothing in this policy limits rights that cannot be excluded under applicable law."],
      ["Payment or access issues", "If you were charged more than once or paid but cannot access your course, contact us so we can review the transaction and enrollment."],
      ["How to request a refund", "Use the contact form with the email used for the purchase, the course name and the payment reference if available. Explain the issue so we can review your request. Do not include card numbers, passwords or banking credentials."],
      ["Request review", "We review requests against this policy, any explicitly stated offer conditions and applicable consumer rights. If more information is needed, we may contact you using the email you provided."],
      ["Refund processing", "If a refund is approved, it is returned through the original payment method. The time for funds to appear depends on the payment provider and your bank."],
    ],
  },
};

export default function LegalPage({ type }) {
  const page = documents[type];

  return (
    <Layout>
      <main className="min-h-screen bg-[#080b12] px-4 py-10 text-slate-100 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-6xl">
          <header className="rounded-2xl border border-blue-800/60 bg-gradient-to-br from-[#203956] to-[#111b2d] p-6 sm:p-9">
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">{page.title}</h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">{page.intro}</p>
          </header>
          <div className="mt-6">
            <article className="rounded-2xl border border-slate-800 bg-[#111720] px-5 sm:px-8">
              <div className="divide-y divide-slate-800">
                {page.sections.map(([heading, body], index) => (
                  <section key={heading} id={`section-${index + 1}`} className="scroll-mt-20 py-6">
                    <h2 className="text-xl font-semibold text-white">{index + 1}. {heading}</h2>
                    <p className="mt-3 whitespace-pre-line leading-7 text-slate-300">{body}</p>
                  </section>
                ))}
              </div>
              <div className="border-t border-slate-800 py-6">
                <Link to="/contact" className="ui-primary-button"><FiMail aria-hidden="true" /> Contact us <FiArrowRight aria-hidden="true" /></Link>
              </div>
            </article>
          </div>
        </div>
      </main>
    </Layout>
  );
}
