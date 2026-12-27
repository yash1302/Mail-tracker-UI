
import Logo from "../components/common/Logo.jsx";

const PrivacyPolicy = () => {
  const sections = [
    {
      title: "1. Introduction",
      content: (
        <>
          <p>
            Welcome to Mail Tracker ("MailTracker", "we", "our", or "us"). MailTracker is an
            email outreach and job application tracking platform that helps
            users manage email communications, follow-ups, and application
            activity.
          </p>
          <p>
            This Privacy Policy explains what information we collect, how we
            use and protect it, when it may be shared, and the choices
            available to you when using MailTracker.
          </p>
          <p>
            By using MailTracker, you acknowledge that you have read this
            Privacy Policy.
          </p>
        </>
      ),
    },
    {
      title: "2. Information We Collect",
      content: (
        <>
          <p>We may collect the following categories of information:</p>
          <h3 className="mt-5 mb-2 text-[15px] font-semibold text-ink">
            A. Account Information
          </h3>
          <ul className="list-disc space-y-1 pl-6 marker:text-ink-3">
            <li>Name and email address provided through Google Sign-In.</li>
            <li>Google account identifiers required for authentication.</li>
            <li>Account preferences and application settings.</li>
          </ul>

          <h3 className="mt-5 mb-2 text-[15px] font-semibold text-ink">
            B. Gmail Information
          </h3>
          <p>
            MailTracker does not have access to your whole mailbox. If you
            connect your Gmail account or install the Gmail add-on, we handle
            only the following:
          </p>
          <ul className="list-disc space-y-1 pl-6 marker:text-ink-3">
            <li>
              <strong>Your Gmail address and access tokens,</strong> so that
              MailTracker can send email for you.
            </li>
            <li>
              <strong>Emails you send with MailTracker,</strong> including
              recipients, subject, content, attachments, and Gmail message
              and thread identifiers.
            </li>
            <li>
              <strong>Replies you open with the Gmail add-on.</strong> When
              you open an email with the MailTracker panel open, the add-on
              checks whether it belongs to a conversation started with
              MailTracker. If it does, we save the replies in that
              conversation. If it does not, we save nothing from that email.
            </li>
            <li>
              Email engagement information, such as tracked opens and clicks.
            </li>
          </ul>

          <h3 className="mt-5 mb-2 text-[15px] font-semibold text-ink">
            C. Application Information
          </h3>
          <ul className="list-disc space-y-1 pl-6 marker:text-ink-3">
            <li>Email templates and saved drafts.</li>
            <li>
              Follow-ups you write or approve, when they go out, and your time
              zone.
            </li>
            <li>Application statuses.</li>
            <li>Job application and recruiter information you provide.</li>
            <li>Usage information needed to operate and troubleshoot the service.</li>
          </ul>
        </>
      ),
    },
    {
      title: "3. How We Use Your Information",
      content: (
        <>
          <p>We use the collected information for the following purposes:</p>
          <ul className="list-disc space-y-1 pl-6 marker:text-ink-3">
            <li>Authenticate users and manage their accounts.</li>
            <li>Connect authorized Gmail accounts.</li>
            <li>Send emails using features explicitly requested by users.</li>
            <li>Display email threads, replies, and communication history.</li>
            <li>
              Schedule and manage email follow-ups, send the automatic
              follow-ups you turn on, and remind you before they go out.
            </li>
            <li>
              Track email opens and link clicks when the corresponding
              tracking features are enabled.
            </li>
            <li>Display application activity and analytics.</li>
            <li>Save drafts and email templates.</li>
            <li>Maintain, secure, and troubleshoot the application.</li>
          </ul>
          <p className="mt-3">
            We do not use Gmail data for purposes unrelated to the
            functionality of MailTracker.
          </p>
        </>
      ),
    },
    {
      title: "4. Google User Data and Gmail API",
      content: (
        <>
          <p>
            MailTracker uses Google OAuth and Google APIs to provide
            Gmail-related functionality. Access is granted only after you
            authorize the requested permissions.
          </p>
          <p>
            We use Google user data only to provide or improve features
            that are visible and relevant to users of MailTracker, in
            accordance with the Google API Services User Data Policy,
            including its Limited Use requirements.
          </p>
          <p>We ask for these permissions, and use each one only as described:</p>
          <ul className="list-disc space-y-1 pl-6 marker:text-ink-3">
            <li>
              <strong>Name, email address, and profile:</strong> to sign you
              in and show which account is connected.
            </li>
            <li>
              <strong>Send email on your behalf:</strong> to send the emails
              and follow-ups you write, review, or schedule in MailTracker.
              If you turn on automatic follow-ups for an email, we send them
              after the number of days you choose, until a reply is recorded or
              you pause or stop them. We also send a reminder from your Gmail
              account to your own address before they go out, unless you turn
              reminders off.
            </li>
            <li>
              <strong>View your email messages when the add-on is running:</strong>{" "}
              to record replies to emails you sent with MailTracker, and show
              their status in the Gmail panel.
            </li>
          </ul>
          <p>
            If you ask MailTracker to write a reply or follow-up with AI, we
            send your name and the text it needs to Google's Gemini API to
            generate the draft. For an email you have already sent, that text
            is the saved messages in the conversation. For an email you are
            still writing, it is the subject and message you have written so
            far. This happens only when you use that feature.
          </p>
          <p>
            We do not sell Google user data or use it to serve advertisements.
            We do not use Google user data to develop or train generalized
            artificial intelligence or machine learning models.
          </p>
          <p>
            We do not allow humans to read your Gmail content except where
            you have given explicit consent, where it is necessary for
            security purposes such as investigating abuse, where required
            by law, or where necessary to comply with applicable policies.
          </p>
          <p>
            Any transfer of Google user data to third parties is limited
            to what is necessary to provide the application's functionality,
            comply with applicable law, or protect against security issues,
            subject to the applicable Google user data requirements.
          </p>
        </>
      ),
    },
    {
      title: "5. Email Tracking",
      content: (
        <>
          <p>
            MailTracker provides email engagement tracking features.
            Depending on the features enabled, these may include:
          </p>
          <ul className="list-disc space-y-1 pl-6 marker:text-ink-3">
            <li>Email open tracking using tracking pixels.</li>
            <li>Link click tracking using tracked links.</li>
            <li>Engagement statistics displayed in your dashboard.</li>
          </ul>
          <p className="mt-3">
            Open tracking may not accurately reflect whether a recipient
            has read an email. Email clients, privacy settings, and
            automatic image loading can affect tracking results.
          </p>
          <p>
            Similarly, automated link scanners may generate clicks that
            do not represent a person's actual interaction.
          </p>
        </>
      ),
    },
    {
      title: "6. Data Storage and Retention",
      content: (
        <>
          <p>
            MailTracker may store account information, authorized email
            information, drafts, follow-up details, and engagement
            statistics to provide its features.
          </p>
          <p>
            We retain information for as long as necessary to provide
            the service, maintain your account, fulfill the purposes
            described in this policy, or meet applicable legal
            requirements.
          </p>
          <p>
            You may request deletion of your account and associated
            information. Some information may be retained for a limited
            period where required by law or necessary to resolve disputes
            and maintain security.
          </p>
        </>
      ),
    },
    {
      title: "7. Data Sharing and Disclosure",
      content: (
        <>
          <p>
            We do not sell or rent your personal information or Google
            user data.
          </p>
          <p>
            We may share limited information in the following circumstances:
          </p>
          <ul className="list-disc space-y-1 pl-6 marker:text-ink-3">
            <li>
              <strong>Service providers:</strong> With infrastructure,
              hosting, database, and other providers that help us operate
              MailTracker, subject to appropriate safeguards.
            </li>
            <li>
              <strong>Legal requirements:</strong> When disclosure is
              required by applicable law or a valid legal process.
            </li>
            <li>
              <strong>Security:</strong> When necessary to investigate
              fraud, abuse, or security incidents and protect the service
              and its users.
            </li>
            <li>
              <strong>With your direction:</strong> When you explicitly
              request or authorize a particular disclosure.
            </li>
          </ul>
        </>
      ),
    },
    {
      title: "8. Data Security",
      content: (
        <>
          <p>
            We take reasonable technical and organizational measures
            designed to protect information handled by MailTracker
            against unauthorized access, alteration, disclosure, or
            destruction.
          </p>
          <p>
            However, no internet transmission or electronic storage
            method can be guaranteed to be completely secure. We
            cannot guarantee absolute security.
          </p>
        </>
      ),
    },
    {
      title: "9. Your Choices and Rights",
      content: (
        <>
          <p>You have several choices regarding your information:</p>
          <ul className="list-disc space-y-1 pl-6 marker:text-ink-3">
            <li>
              You can choose whether to connect your Google account
              and authorize Gmail permissions.
            </li>
            <li>
              You can edit, pause, or stop automatic follow-ups at any time,
              and turn off their reminder emails.
            </li>
            <li>
              You can revoke MailTracker's Google account access
              through your Google Account's third-party connections
              settings.
            </li>
            <li>
              You can request access to, correction of, or deletion
              of your personal information, subject to applicable law.
            </li>
            <li>
              You can stop using MailTracker at any time.
            </li>
          </ul>
          <p className="mt-3">
            Revoking Google access may prevent Gmail-related features
            from working.
          </p>
        </>
      ),
    },
    {
      title: "10. Children's Privacy",
      content: (
        <p>
          MailTracker is not intended for children under the age of
          13. We do not knowingly collect personal information from
          children under 13. If we become aware that such information
          has been collected, we will take appropriate steps to delete it.
        </p>
      ),
    },
    {
      title: "11. Changes to This Privacy Policy",
      content: (
        <p>
          We may update this Privacy Policy from time to time to reflect
          changes in our application, practices, or legal requirements.
          Any changes will be published on this page with an updated
          revision date.
        </p>
      ),
    },
    {
      title: "12. Contact Us",
      content: (
        <>
          <p>
            If you have questions about this Privacy Policy, your
            information, or a data deletion request, contact us at:
          </p>
          <p className="mt-3">
            <strong>MailTracker</strong>
            <br />
            Email:{" "}
            <a
              href="mailto:jadhavyash623@gmail.com"
              className="text-ink underline decoration-stamp underline-offset-4"
            >
              jadhavyash623@gmail.com
            </a>
          </p>
        </>
      ),
    },
  ];

  return (
    <main className="min-h-svh bg-paper px-6 py-10">
      <article className="mx-auto max-w-2xl max-md:[overflow-wrap:anywhere]">
        <a
          href="/landing"
          aria-label="Mail Tracker home"
          className="max-md:relative max-md:before:absolute max-md:before:-inset-3 max-md:before:content-['']"
        >
          <Logo />
        </a>
        <header className="mb-10 mt-12 border-b border-line pb-8">
          <h1 className="text-[36px] font-semibold leading-tight tracking-[-0.025em] text-ink">
            Privacy Policy
          </h1>
          <p className="mt-2 font-mono text-[12px] text-ink-3">
            Last updated: December 27, 2026
          </p>
          <p className="mt-5 text-[15px] leading-7 text-ink-2">
            This policy describes how MailTracker collects, uses,
            stores, and protects your information when you use our
            application.
          </p>
        </header>

        <div className="space-y-10 text-[15px] leading-7 text-ink-2">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-3 text-[19px] font-semibold tracking-[-0.01em] text-ink">
                {section.title}
              </h2>
              <div className="space-y-3">{section.content}</div>
            </section>
          ))}
        </div>

        <footer className="mt-14 border-t border-line pt-6 font-mono text-[12px] text-ink-3">
          © 2026 MailTracker. All rights reserved.
        </footer>
      </article>
    </main>
  );
};

export default PrivacyPolicy;