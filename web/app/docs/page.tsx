import Link from "next/link";
import { CodeBlock } from "@/components/ui";

export default function DocsPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand text-white">
              W
            </span>
            WAPI Cloud
          </Link>
          <Link href="/dashboard" className="btn-primary">
            Dashboard
          </Link>
        </div>
      </header>

      <article className="mx-auto max-w-4xl space-y-8 px-6 py-12">
        <div>
          <h1 className="text-3xl font-bold">API documentation</h1>
          <p className="mt-2 text-neutral-600">
            The WAPI Cloud REST API lets your app send WhatsApp messages. Base
            URL is your backend, e.g.{" "}
            <code className="font-mono text-sm">http://localhost:4000</code>.
          </p>
        </div>

        <Section title="1. Authentication">
          <p className="text-neutral-600">
            Every <code className="font-mono">/v1</code> request needs your API
            key. Create one in the dashboard. Either header works:
          </p>
          <CodeBlock>{`Authorization: Bearer wapi_xxx
x-api-key: wapi_xxx`}</CodeBlock>
        </Section>

        <Section title="2. Connect a WhatsApp number">
          <p className="text-neutral-600">
            Create a session, then poll for a QR code and scan it. (The
            dashboard does this for you under{" "}
            <Link href="/dashboard/sessions" className="text-brand-dark underline">
              WhatsApp numbers
            </Link>
            .)
          </p>
          <CodeBlock>{`# Create a session
curl -X POST http://localhost:4000/v1/sessions \\
  -H "Authorization: Bearer wapi_xxx" \\
  -H "Content-Type: application/json" \\
  -d '{"name":"main"}'

# Poll for the QR code, then scan it in WhatsApp > Linked Devices
curl http://localhost:4000/v1/sessions/<sessionId>/qr \\
  -H "Authorization: Bearer wapi_xxx"
# -> { "status":"qr_ready", "connected":false, "qrCode":"data:image/png;base64,..." }
# Once linked: { "status":"connected", "connected":true }`}</CodeBlock>
        </Section>

        <Section title="3. Send a text message">
          <CodeBlock>{`curl -X POST http://localhost:4000/v1/messages \\
  -H "Authorization: Bearer wapi_xxx" \\
  -H "Content-Type: application/json" \\
  -d '{
    "sessionId": "<sessionId>",
    "to": "+919999999999",
    "type": "text",
    "text": "Hello from WAPI Cloud!"
  }'`}</CodeBlock>
        </Section>

        <Section title="4. Send an image message">
          <CodeBlock>{`{
  "sessionId": "<sessionId>",
  "to": "+919999999999",
  "type": "image",
  "url": "https://example.com/pic.jpg",
  "caption": "Optional caption"
}`}</CodeBlock>
        </Section>

        <Section title="Errors & rate limits">
          <p className="text-neutral-600">All errors are JSON:</p>
          <CodeBlock>{`{ "error": { "code": "invalid_api_key", "message": "Invalid or missing API key." } }`}</CodeBlock>
          <p className="mt-3 text-neutral-600">
            Common codes:{" "}
            <code className="font-mono text-sm">bad_request</code>,{" "}
            <code className="font-mono text-sm">invalid_api_key</code>,{" "}
            <code className="font-mono text-sm">rate_limited</code>,{" "}
            <code className="font-mono text-sm">session_not_found</code>,{" "}
            <code className="font-mono text-sm">engine_unreachable</code>. Each
            key is limited per minute; responses include{" "}
            <code className="font-mono text-sm">X-RateLimit-Remaining</code>.
          </p>
        </Section>
      </article>
    </main>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
