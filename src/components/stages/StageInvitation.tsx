'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Compass, Sparkles } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import { unlockBrowserAudio } from '@/lib/audioUnlock';
import styles from './StageInvitation.module.css';

interface StageInvitationProps {
  canResumeUniverse: boolean;
  onBegin: () => void;
  onResumeUniverse: () => void;
}

export function StageInvitation({
  canResumeUniverse,
  onBegin,
  onResumeUniverse,
}: StageInvitationProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const items = el.querySelectorAll('[data-invite-reveal]');
      gsap.fromTo(
        items,
        { opacity: 0, y: 24, filter: 'blur(6px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 1.15,
          stagger: 0.22,
          ease: 'power3.out',
          clearProps: 'filter',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleOpenSurprise = async () => {
    if (isLeaving) return;
    setIsLeaving(true);

    // Unlock audio strictly within the user gesture
    await unlockBrowserAudio();

    const el = containerRef.current;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!el || prefersReducedMotion) {
      onBegin();
      return;
    }

    gsap.to(el, {
      opacity: 0,
      scale: 0.96,
      duration: 0.85,
      ease: 'power2.inOut',
      onComplete: onBegin,
    });
  };

  const handleResume = async () => {
    if (isLeaving) return;
    setIsLeaving(true);
    await unlockBrowserAudio();
    onResumeUniverse();
  };

  return (
    <section
      ref={containerRef}
      className={styles.container}
      aria-label="Birthday Invitation"
    >
      <div className={styles.card}>
        <div className={styles.crest} data-invite-reveal>
          <Sparkles size={13} aria-hidden="true" />
          <span>{EXPERIENCE_CONTENT.projectTitle}</span>
        </div>

        <p className={styles.prelude} data-invite-reveal>
          {EXPERIENCE_CONTENT.invitation.preludeLine}
        </p>

        <div className={styles.nameWrap} data-invite-reveal>
          <h1 className={`${styles.recipientName} celestial-shimmer-text`}>
            {EXPERIENCE_CONTENT.recipient.fullName}
          </h1>
          <span className={styles.nameUnderline} aria-hidden="true" />
        </div>

        <p className={styles.supporting} data-invite-reveal>
          {EXPERIENCE_CONTENT.invitation.supportingMessage}
        </p>

        <div className={styles.actions} data-invite-reveal>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleOpenSurprise}
            disabled={isLeaving}
          >
            <span>{EXPERIENCE_CONTENT.invitation.ctaLabel}</span>
          </button>

          {canResumeUniverse && (
            <button
              type="button"
              className={styles.secondaryLink}
              onClick={handleResume}
              disabled={isLeaving}
            >
              <Compass size={15} aria-hidden="true" />
              <span>{EXPERIENCE_CONTENT.invitation.returningCtaLabel}</span>
            </button>
          )}
        </div>
      </div>

      <p className={styles.footnote} data-invite-reveal>
        Sound recommended · Best experienced unhurried
      </p>
    </section>
  );
}
