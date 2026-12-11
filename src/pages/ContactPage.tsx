import { type FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { KineticNavLink } from '../components/KineticNavLink';
import { LetsTalkActionButton } from '../components/LetsTalkCard';
import { PORTFOLIO } from '../data/portfolio';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setErrorMessage('Complete your name, email address, and project message before opening your mail client.');
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${trimmedName}`);
    const body = encodeURIComponent(
      `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMessage}`
    );

    window.location.href = `${PORTFOLIO.contact.mailto}?subject=${subject}&body=${body}`;
    setStatusMessage('Opening your email client with the message prefilled.');
  };

  return (
    <div className="min-h-[100svh] bg-[#0A0808] text-white">
      <header className="mx-auto flex max-w-[1440px] items-center justify-between px-[var(--hero-padding-x)] py-6">
        <Link
          to="/"
          translate="no"
          className="inline-flex min-h-[44px] items-center text-[1.35rem] font-bold tracking-[-0.03em] text-white no-underline hover:opacity-85 md:text-[1.5rem]"
        >
          {PORTFOLIO.brandMark}
        </Link>

        <KineticNavLink
          label="Back to Home"
          href="/"
          className="text-[0.9375rem] font-medium"
        />
      </header>

      <main
        id="main-content"
        className="mx-auto grid max-w-[1440px] gap-12 px-[var(--hero-padding-x)] pb-24 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16 lg:pt-16"
      >
        <div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-black uppercase leading-[0.92] tracking-[-0.04em] text-white">
            Let&apos;s Talk
          </h1>
          <p className="mt-6 max-w-[54ch] text-[1rem] leading-relaxed text-white/80">
            {PORTFOLIO.contact.availability}.
          </p>

          <dl className="mt-10 divide-y divide-white/10 border-y border-white/10">
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="text-[0.8125rem] text-white/58">Email</dt>
              <dd>
                <a
                  href={PORTFOLIO.contact.mailto}
                  className="text-[0.95rem] font-medium text-white underline decoration-white/25 underline-offset-4 hover:text-[#f67624]"
                >
                  {PORTFOLIO.contact.email}
                </a>
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="text-[0.8125rem] text-white/58">Phone</dt>
              <dd>
                <a
                  href={PORTFOLIO.contact.tel}
                  className="text-[0.95rem] font-medium text-white no-underline tabular-nums hover:text-[#f67624]"
                >
                  {PORTFOLIO.contact.phone}
                </a>
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="text-[0.8125rem] text-white/58">Location</dt>
              <dd className="text-[0.95rem] text-white/85">{PORTFOLIO.contact.location}</dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="text-[0.8125rem] text-white/58">Profiles</dt>
              <dd className="flex items-center gap-5">
                <a
                  href={PORTFOLIO.contact.github}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[0.95rem] font-medium text-white underline decoration-white/25 underline-offset-4 hover:text-[#f67624]"
                >
                  GitHub
                </a>
                <a
                  href={PORTFOLIO.contact.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[0.95rem] font-medium text-white underline decoration-white/25 underline-offset-4 hover:text-[#f67624]"
                >
                  LinkedIn
                </a>
              </dd>
            </div>
          </dl>

          <div className="mt-8">
            <LetsTalkActionButton
              href={PORTFOLIO.resume.href}
              download={PORTFOLIO.resume.fileName}
              label={PORTFOLIO.resume.label}
              direction="down"
              size="lg"
            />
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-[var(--radius-md)] border border-white/12 bg-[#0D0B0B] p-6 sm:p-8"
        >
          <h2 className="text-[1.25rem] font-bold tracking-[-0.02em] text-white">
            Send a Message
          </h2>

          <div className="mt-6 flex flex-col gap-5">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-2 block text-[0.8125rem] font-medium text-white/80"
              >
                Your Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Alex Rivera…"
                className="w-full rounded-[var(--radius-xs)] border border-white/18 bg-[#0A0808] px-3.5 py-3 text-[0.9375rem] text-white placeholder:text-white/40 transition-colors duration-200 focus:border-white/60"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-2 block text-[0.8125rem] font-medium text-white/80"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="alex@company.com…"
                className="w-full rounded-[var(--radius-xs)] border border-white/18 bg-[#0A0808] px-3.5 py-3 text-[0.9375rem] text-white placeholder:text-white/40 transition-colors duration-200 focus:border-white/60"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-2 block text-[0.8125rem] font-medium text-white/80"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                required
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Share details about the role, project, or collaboration…"
                className="w-full resize-y rounded-[var(--radius-xs)] border border-white/18 bg-[#0A0808] px-3.5 py-3 text-[0.9375rem] text-white placeholder:text-white/40 transition-colors duration-200 focus:border-white/60"
              />
            </div>

            {errorMessage && (
              <p role="alert" className="text-[0.85rem] text-[#f67624]">
                {errorMessage}
              </p>
            )}

            {statusMessage && (
              <p aria-live="polite" className="text-[0.85rem] text-white/80">
                {statusMessage}
              </p>
            )}

            <LetsTalkActionButton
              type="submit"
              label="Compose Email"
              direction="ne"
              size="lg"
              className="w-full justify-between"
            />
          </div>
        </form>
      </main>
    </div>
  );
}
