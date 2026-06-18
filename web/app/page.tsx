import Link from "next/link";

const features = [
  {
    title: "Instant API keys",
    body: "Sign up and generate a secret key in seconds. Keys are hashed and shown only once.",
  },
  {
    title: "Connect any number",
    body: "Link a WhatsApp number by scanning a QR code right from your dashboard.",
  },
  {
    title: "Simple REST API",
    body: "Send text and image messages with a single POST request. No SDK required.",
  },
  {
    title: "Usage & rate limits",
    body: "Track every call, see failures, and stay within per-key rate limits.",
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2 text-lg font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">
            W
          </span>
          WAPI Cloud
        </div>
        <nav className="flex items-center gap-3">
          <Link href="/docs" className="text-sm font-medium text-neutral-600 hover:text-neutral-900">
            Docs
          </Link>
          <Link href="/login" className="btn-ghost">
            Log in
          </Link>
          <Link href="/signup" className="btn-primary">
            Get API key
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-10 pt-16 text-center">
        <span className="badge bg-brand/10 text-brand-dark">
          WhatsApp messaging API
        </span>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
          Send WhatsApp messages with a{" "}
          <span className="text-brand">simple REST API</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-neutral-600">
          Sign up, create an API key, connect your WhatsApp number, and start
          sending messages — the way you&apos;d use any modern developer API.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link href="/signup" className="btn-primary px-6 py-3 text-base">
            Start building
          </Link>
          <Link href="/docs" className="btn-ghost px-6 py-3 text-base">
            Read the docs
          </Link>
        </div>

        <div className="mx-auto mt-14 max-w-2xl text-left">
          <pre className="overflow-x-auto rounded-2xl bg-neutral-900 p-5 text-sm leading-relaxed text-neutral-100 shadow-lg">
            <code>{`curl -X POST https://api.your-domain.com/v1/messages \\
  -H "Authorization: Bearer wapi_xxx" \\
  -H "Content-Type: application/json" \\
  -d '{
    "sessionId": "...",
    "to": "+919999999999",
    "type": "text",
    "text": "Hello from WAPI Cloud!"
  }'`}</code>
          </pre>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card p-5">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-neutral-600">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-neutral-200 py-8 text-center text-sm text-neutral-500">
        WAPI Cloud — a developer-friendly gateway on top of the OpenWA engine.
      </footer>
    </main>
  );
}
