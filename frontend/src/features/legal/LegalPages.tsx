import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { instituteContact, instituteName } from '../../lib/config';
import { routes } from '../../routes/paths';

type LegalSection = {
  title: string;
  paragraphs?: ReactNode[];
  items?: string[];
};

function LegalDocument({
  title,
  intro,
  notice,
  sections,
}: {
  title: string;
  intro: string;
  notice: string;
  sections: LegalSection[];
}) {
  return (
    <main className="public-info-page legal-document">
      <p className="page-eyebrow">Student information</p>
      <h1>{title}</h1>
      <p className="public-info-intro">{intro}</p>
      <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="note">
        {notice}
      </p>

      <div className="mt-8 grid gap-4">
        {sections.map((section) => (
          <section key={section.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">{section.title}</h2>
            {section.paragraphs?.map((paragraph, index) => (
              <p key={`${section.title}-${index}`} className="mt-3 text-sm leading-7 text-slate-600">{paragraph}</p>
            ))}
            {section.items ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600">
                {section.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            ) : null}
          </section>
        ))}
      </div>

      <div className="mt-8 rounded-2xl bg-slate-100 p-5 text-sm leading-6 text-slate-700">
        <p>
          Questions? Contact {instituteName} at{' '}
          <a className="font-semibold text-brand-700 underline" href={`mailto:${instituteContact.email}`}>
            {instituteContact.email}
          </a>
          {' '}or{' '}
          <a className="font-semibold text-brand-700 underline" href={`tel:${instituteContact.phone.replace(/\s/g, '')}`}>
            {instituteContact.phone}
          </a>.
        </p>
        <p className="mt-1">
          <a
            className="font-semibold text-brand-700 underline"
            href={instituteContact.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {instituteContact.address}
          </a>
        </p>
        <p className="mt-3">
          You may also <Link className="font-semibold text-brand-700 underline" to={routes.contact}>send an enquiry</Link>.
        </p>
      </div>
    </main>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      intro={`This draft explains what information the current ${instituteName} website asks for and how the platform uses it.`}
      notice="The institute has not yet set a published data-retention period or confirmed its legal entity details. Please contact the institute for current information; this page needs review before it is treated as final."
      sections={[
        {
          title: 'Information you provide',
          paragraphs: [
            'When you send an enquiry, the website submits your name, mobile number, email address, course interest, and message. The enquiry is stored as a lead in the Admin Portal.',
            'The registration form asks for your name, email, mobile number, college, branch, year, course, preferred class mode, preferred time, and password. The current account-creation request sends only your name, email, mobile number, and password; the other selections are not currently saved with the account.',
          ],
        },
        {
          title: 'How the information is used',
          paragraphs: [
            'Enquiry details are used by authorized institute staff to respond to you and follow up about the course you selected.',
            'Account details are used to create and secure a student account, verify your email, provide access to the student portal, and administer your learning and fee records.',
            'Passwords are used for sign-in and are stored by the authentication system as password hashes, not as readable passwords.',
          ],
        },
        {
          title: 'What happens after an enquiry or registration',
          items: [
            'An enquiry is saved in the Admin Portal and an email notification is sent to the admissions inbox. If that email cannot be sent, the enquiry remains saved and the website will show you other ways to contact admissions.',
            'A new student account remains inactive until you enter the email verification code sent to your address. Once verified, you can sign in to the student portal.',
            'You can request a password reset through the sign-in page; a reset code is sent to your registered email address.',
          ],
        },
        {
          title: 'Access and service providers',
          paragraphs: [
            'Access to student and enquiry information is restricted by account role in the platform. Authorized staff can access information needed for institute operations; trainers and students have role-limited access.',
            'The hosting, database, and email services configured by the institute may process information to operate the website and send messages. The institute should add the names of its active providers before finalizing this notice.',
          ],
        },
        {
          title: 'Retention and requests',
          paragraphs: [
            'A specific retention period and deletion process have not yet been provided for this website. Contact the institute to ask how long your records are retained or to request access, correction, or deletion. Requests may need to be considered alongside academic, financial, and other record-keeping requirements.',
          ],
        },
        {
          title: 'Payments',
          paragraphs: [
            'The public website does not currently process online payments or ask for card details. Fee payments are recorded in the student platform by institute staff. Do not include bank, card, or other payment credentials in an enquiry message.',
          ],
        },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <LegalDocument
      title="Terms of Use"
      intro={`These draft terms describe basic use of the ${instituteName} public website and student portal.`}
      notice="Confirm course availability, batch dates, final fees, payment arrangements, and cancellation terms with admissions in writing before enrolling or paying."
      sections={[
        {
          title: 'Course information and enquiries',
          paragraphs: [
            'The public website provides course descriptions, syllabuses, fees, durations, learning modes, and general schedule options. Contact admissions to confirm current batch dates, seat availability, and the details applicable to your enrolment.',
            'Submitting an enquiry does not itself confirm admission, reserve a seat, or create an enrolment. Admissions will provide next steps and confirm enrolment details.',
          ],
        },
        {
          title: 'Student accounts',
          paragraphs: [
            'Provide accurate account information and keep your sign-in credentials private. Student access is enabled after email verification. Contact the institute if you believe someone else has accessed your account.',
          ],
        },
        {
          title: 'Training and portal use',
          paragraphs: [
            'The platform supports access to course materials, assignments, attendance, evaluations, certificates, and fee records according to the student account permissions.',
            'The website describes practical IT training. It does not promise a job, salary, placement, or other employment outcome.',
          ],
        },
        {
          title: 'Fees and payments',
          paragraphs: [
            'Course fees are shown in the public course catalog. Confirm the final amount, any instalment arrangement, due dates, and payment method with admissions before paying; specific instalment terms have not been published.',
            'The public website does not currently process online payments. Payments are handled with the institute and recorded in the student platform.',
          ],
        },
        {
          title: 'Cancellation and refunds',
          paragraphs: [
            <>
              The institute has not supplied finalized cancellation or refund rules. Request the applicable terms in writing before payment. See the{' '}
              <Link className="font-semibold text-brand-700 underline" to={routes.refunds}>Cancellation &amp; Refund Information</Link> page.
            </>,
          ],
        },
      ]}
    />
  );
}

export function CancellationRefundPolicyPage() {
  return (
    <LegalDocument
      title="Cancellation & Refund Information"
      intro="Read this information before enrolling or making a payment."
      notice={`${instituteName} has not provided finalized cancellation or refund rules. This page does not promise that any charge is refundable or non-refundable.`}
      sections={[
        {
          title: 'Before you pay',
          paragraphs: [
            'Contact admissions and request the cancellation and refund terms that apply to your course and batch in writing before making a payment.',
            'Ask the institute to confirm the cancellation deadline, refund eligibility, any deductions, the expected processing time, and how any instalments or other charges are handled.',
          ],
        },
        {
          title: 'Requesting a cancellation',
          paragraphs: [
            'To request cancellation or ask about a refund, contact the institute using the email address or phone number below. Include your name, course, batch (if assigned), and payment receipt or reference. Do not send card or bank credentials.',
            'The institute will review your request under the written terms provided for your enrolment. No specific outcome or processing time is stated on this page because those terms have not yet been confirmed.',
          ],
        },
        {
          title: 'Payment method',
          paragraphs: [
            'The website currently records fees but does not process online payments. Confirm the payment method and keep the receipt or transaction reference supplied by the institute.',
          ],
        },
      ]}
    />
  );
}
