import { useEffect, useRef, useState } from 'react';

interface ContactCopyProps {
  email: string;
}

export function ContactCopy({ email }: ContactCopyProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = undefined;
    }, 1000);
  }

  return (
    <span className="contact-wrap">
      <button
        type="button"
        className="contact-btn"
        onClick={() => { void handleCopy(); }}
        aria-label={`Copy email address ${email}`}
      >
        <span className="contact-inner">
          Contact
          <span className="copy-icon-slot" data-copied={copied} aria-hidden="true">
            {/* Double-square copy icon */}
            <svg
              className="copy-svg copy-svg-squares"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="9" y="9" width="12" height="12" rx="2.2" />
              <path d="M5 15H4.2A2.2 2.2 0 0 1 2 12.8V4.2A2.2 2.2 0 0 1 4.2 2h8.6A2.2 2.2 0 0 1 15 4.2V5" />
            </svg>
            {/* Subtle checkmark confirmation */}
            <svg
              className="copy-svg copy-svg-check"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4.5 12.8l4.8 4.8L19.5 6.8" />
            </svg>
          </span>
        </span>
      </button>

      <span className="copy-toast" data-visible={copied} role="status" aria-live="polite">
        Copied to clipboard
      </span>
    </span>
  );
}
