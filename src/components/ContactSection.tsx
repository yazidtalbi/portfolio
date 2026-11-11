import { useId, useRef, useState, type FormEvent } from 'react';
import ContactPigeon from './ContactPigeon';
import '../styles/contact-section.css';

type Props = { id?: string; home?: boolean };

/** Shared by the portfolio and every case study, including modal presentations. */
export default function ContactSection({ id, home = false }: Props) {
  const formId = useId();
  const sending = useRef(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  async function sendLetter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (sending.current || !form.reportValidity()) return;
    sending.current = true;
    setStatus('sending');
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Could not send letter');
      setStatus('success');
    } catch {
      setStatus('error');
    } finally {
      sending.current = false;
    }
  }

  return (
    <section id={id} className="portfolio-contact" aria-label="Start a project">
      <div id={home ? 'philosophy-sliding-strip-container' : undefined} className="portfolio-contact__ornament" aria-hidden="true">
        <div id={home ? 'philosophy-sliding-strip' : undefined} className={`portfolio-contact__strip ${home ? '' : 'portfolio-contact__strip--animated'}`} />
      </div>
      <div className="portfolio-contact__form-panel">
        <div className="portfolio-contact__content">
          {status === 'success' ? (
            <div className="portfolio-contact__success" role="status">
              <h3>The pact<br />begins.</h3>
              <p>I’ll be in touch soon.</p>
            </div>
          ) : (
            <>
              <div className="portfolio-contact__intro">
                <h3>United,<br /><em>we thrive</em></h3>
                <p>Let’s craft a distinctive product experience that works<br className="hidden lg:block" /> beautifully and drives meaningful growth.</p>
              </div>
              <form action="https://formspree.io/f/xykroplw" method="POST" onSubmit={sendLetter} aria-busy={status === 'sending'}>
                <div className="portfolio-contact__field">
                  <label className="sr-only" htmlFor={`${formId}-email`}>Your Email</label>
                  <input id={`${formId}-email`} type="email" name="email" autoComplete="email" placeholder="Your Email" required />
                  <svg className="portfolio-contact__mail" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
                </div>
                <div className="portfolio-contact__field">
                  <label className="sr-only" htmlFor={`${formId}-message`}>Tell me about your project</label>
                  <textarea id={`${formId}-message`} name="message" rows={3} placeholder="Tell me about your project..." required />
                </div>
                <div className="portfolio-contact__submit">
                  <button type="submit" className="ornate-button ornate-button--primary ornate-button--contact" disabled={status === 'sending'}>{status === 'sending' ? 'Sending...' : 'Send letter'}</button>
                  {status === 'error' && <p className="portfolio-contact__error" role="alert">Your letter couldn’t be sent. Please try again.</p>}
                </div>
              </form>
            </>
          )}
          <div className="portfolio-contact__mobile-pigeon"><ContactPigeon className="block h-auto w-full" /></div>
        </div>
      </div>
      <div className="portfolio-contact__desktop-pigeon"><ContactPigeon /></div>
    </section>
  );
}
