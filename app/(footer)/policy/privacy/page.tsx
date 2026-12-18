import Link from "next/link";

export default function PrivacyPage() {
  return (
    <article className="w-full min-w-0 py-12 sm:py-16">
      <h1 className="mb-4 text-3xl font-semibold tracking-tight text-foreground sm:mb-6 sm:text-5xl">
        Privacy Policy
      </h1>
      <p className="mb-8 text-base text-muted-foreground sm:mb-12">
        Last updated on <time dateTime="2026-12-18">December 18, 2026</time>
      </p>
      <div className="space-y-8 text-base leading-relaxed text-muted-foreground sm:space-y-12 sm:text-lg sm:leading-relaxed [&_strong]:font-medium [&_strong]:text-foreground">
        <p>
          This policy explains what CloseAI collects when you visit our site,
          chat as a guest user, sign in or subscribe. It also explains who can
          see your content and how to ask us to access, correct or delete your
          information.
        </p>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
            1. Information we use
          </h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Account and profile:</strong> We use your email address,
              sign-in details, display name and any profile information you
              provide to manage your account. If you use a sign-in provider, we
              receive the account details it shares with us.
            </li>
            <li>
              <strong>Chats and files:</strong> We process prompts, conversation
              history, responses, uploads and any custom instructions you
              provide to generate answers and display your conversations.
            </li>
            <li>
              <strong>Usage and device information:</strong> We use information
              such as IP addresses, usage counts, browser settings and error
              logs to operate the site, apply plan limits, protect accounts and
              troubleshoot problems.
            </li>
            <li>
              <strong>Subscriptions:</strong> Stripe collects payment details at
              checkout. We use customer and subscription identifiers, plan
              details and payment status to provide paid features and handle
              billing questions.
            </li>
            <li>
              <strong>Support and feedback:</strong> When you contact us, we use
              the contact details, ratings, reports and messages you provide to
              respond and investigate issues.
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
            2. AI providers and training
          </h2>
          <p>
            To generate a response, CloseAI may send your prompt, relevant
            messages, images, file information and personalization details to
            OpenAI or Google Gemini. The provider can vary by model and
            availability. This also applies to guest and temporary chats.
          </p>
          <p>
            You retain your rights to your inputs. CloseAI does not use your API
            inputs or outputs to train its models unless you explicitly opt in.
            Generating a response still requires the selected provider to
            process your request.
          </p>
          <p>
            Open the data section in settings to change your preferences for
            model improvement and personalized ads. This browser saves your
            choices. They do not change how long a provider keeps your data. For
            questions about how a choice applies to your account,{" "}
            <Link
              className="text-foreground hover:opacity-90 transition-all"
              href="/company/contact"
            >
              contact us
            </Link>
            .
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
            3. Chat history and retention
          </h2>
          <p>
            <strong>Guest chats:</strong> Guest messages are processed to answer
            you without adding the conversation to an account history. Your
            browser may temporarily hold a prompt while it opens a chat. Uploads
            and shared copies are stored separately.
          </p>
          <p>
            <strong>Saved chats:</strong> We store signed-in conversations so
            you can return to them. You can delete a conversation from your
            history. Archiving a chat hides it from the main list and keeps the
            conversation available.
          </p>
          <p>
            <strong>Temporary chats:</strong> CloseAI stores these conversations
            on the server and uses a browser cookie to hide them from your
            regular history. They may reappear if you clear cookies or switch
            browsers. To remove a temporary conversation, save it to history and
            then delete it.
          </p>
          <p>
            How long we keep other records depends on what they are used for,
            including maintaining your account, resolving support requests,
            investigating misuse and meeting billing or legal obligations.
            Cookie lifetimes are listed in our{" "}
            <Link
              className="text-foreground hover:opacity-90 transition-all"
              href="/policy/cookies"
            >
              cookie policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
            4. Uploads and public links
          </h2>
          <p>
            <span className="text-foreground">
              Anyone with a direct file link may be able to open an upload
            </span>
            , even if you have never shared the conversation. Avoid uploading
            passwords, confidential documents or other sensitive information.
          </p>
          <p>
            Sharing a chat, message or response creates a separate copy that
            anyone with the link can view, save or forward. It may include a
            title, messages and attachments. Deleting the original conversation
            may leave the shared copy and uploaded files accessible. To request
            removal,{" "}
            <Link
              className="text-foreground hover:opacity-90 transition-all"
              href="/company/contact"
            >
              contact us
            </Link>{" "}
            and identify the relevant link. We cannot retrieve copies another
            person has saved.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
            5. Service providers and disclosures
          </h2>
          <p>
            We use Supabase for sign-in, database and file storage, Stripe for
            payments, and hosting and email providers to run the site and
            deliver support messages. These providers may process information in
            countries other than your own. We may also disclose information when
            required by law or to investigate fraud, abuse or security
            incidents.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
            6. Your choices and requests
          </h2>
          <p>
            You can edit your profile, delete saved chats and{" "}
            <Link
              className="text-foreground hover:opacity-90 transition-all"
              href="/policy/cookies"
            >
              cookie preferences
            </Link>
            . You may also have rights to access, correct, delete or transfer
            your data, limit or object to processing, withdraw consent or
            complain to a privacy regulator.
          </p>
          <p>
            Use our{" "}
            <Link
              className="text-foreground hover:opacity-90 transition-all"
              href="/company/contact"
            >
              contact us
            </Link>{" "}
            to make a privacy request. Tell us which account or content it
            concerns and what you would like us to do. We may need to verify
            your identity. Please keep passwords and payment details out of your
            message.
          </p>
        </section>
      </div>
    </article>
  );
}
