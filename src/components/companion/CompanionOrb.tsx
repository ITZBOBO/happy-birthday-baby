'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Send, Sparkles, X } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { WebsiteAct } from '@/config/content.types';
import { useExperienceStore } from '@/store/useExperienceStore';
import {
  ACT_LABELS,
  generateCuratedCompanionReply,
  type CompanionMood,
  type CompanionSuggestedAction,
} from '@/lib/companionFallback';
import styles from './CompanionOrb.module.css';

interface ChatTurn {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  suggestedAction?: CompanionSuggestedAction;
}

interface CompanionOrbProps {
  currentAct?: WebsiteAct;
  onNavigateAct?: (act: WebsiteAct) => void;
}

export function CompanionOrb({
  currentAct = 'photo-book',
  onNavigateAct,
}: CompanionOrbProps) {
  const isOpen = useExperienceStore((s) => s.isCompanionOpen);
  const setOpen = useExperienceStore((s) => s.setCompanionOpen);
  const activeWhisper = useExperienceStore((s) => s.activeCompanionWhisper);
  const setWhisper = useExperienceStore((s) => s.setCompanionWhisper);
  const promiseCompleted = useExperienceStore((s) => s.promiseCompleted);

  const [mood, setMood] = useState<CompanionMood>('idle');
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [lockedWelcomeAct, setLockedWelcomeAct] = useState<WebsiteAct | null>(null);
  const [messages, setMessages] = useState<ChatTurn[]>([]);

  const welcomeAct = lockedWelcomeAct ?? currentAct;
  const welcomeGreeting = EXPERIENCE_CONTENT.companion.stageGreetings[welcomeAct];

  const listRef = useRef<HTMLDivElement | null>(null);
  const whisperIdxRef = useRef(0);
  const turnCounterRef = useRef(1);

  // Periodic gentle ambient whisper when drawer is closed
  useEffect(() => {
    if (isOpen) return;
    const whispers = EXPERIENCE_CONTENT.companion.ambientWhispers;
    const interval = window.setInterval(() => {
      const nextLine = whispers[whisperIdxRef.current % whispers.length];
      whisperIdxRef.current += 1;
      setWhisper(nextLine);
      setMood('whispering');
    }, 24_000);

    return () => window.clearInterval(interval);
  }, [isOpen, setWhisper]);

  // Auto-fade whispers cleanly after 7 seconds
  useEffect(() => {
    if (!activeWhisper) return;
    const timer = window.setTimeout(() => {
      setWhisper(null);
      setMood('idle');
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [activeWhisper, setWhisper]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleActionJump = (targetAct: WebsiteAct) => {
    if (!onNavigateAct) return;
    setOpen(false);
    onNavigateAct(targetAct);
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const nextId = (prefix: string) => {
      turnCounterRef.current += 1;
      return `${prefix}-${turnCounterRef.current}`;
    };

    const userTurn: ChatTurn = {
      id: nextId('u'),
      sender: 'user',
      text: trimmed,
    };

    if (!lockedWelcomeAct) {
      setLockedWelcomeAct(currentAct);
    }
    setMessages((prev) => [...prev, userTurn]);
    setInput('');
    setIsSending(true);
    setMood('curious');

    const progress = {
      currentAct,
      promiseCompleted,
    };

    try {
      const res = await fetch('/api/companion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, progress }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          reply?: string;
          mood?: CompanionMood;
          suggestedAction?: CompanionSuggestedAction;
        };
        if (data.reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: nextId('b'),
              sender: 'bot',
              text: data.reply as string,
              suggestedAction: data.suggestedAction,
            },
          ]);
          setMood(data.mood ?? 'happy');
          setIsSending(false);
          return;
        }
      }
    } catch {
      // Seamless local fallback below
    }

    const fallback = generateCuratedCompanionReply(trimmed, progress);
    setMessages((prev) => [
      ...prev,
      {
        id: nextId('b'),
        sender: 'bot',
        text: fallback.reply,
        suggestedAction: fallback.suggestedAction,
      },
    ]);
    setMood(fallback.mood);
    setIsSending(false);
  };

  return (
    <aside className={styles.dock} aria-label={EXPERIENCE_CONTENT.companion.name}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={styles.drawer}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label={`Chat with ${EXPERIENCE_CONTENT.companion.name}`}
          >
            <div className={styles.drawerHeader}>
              <div className={styles.headerIdentity}>
                <span className={styles.miniOrb} aria-hidden="true">
                  <Sparkles size={14} />
                </span>
                <div>
                  <p className={styles.companionName}>{EXPERIENCE_CONTENT.companion.name}</p>
                  <p className={styles.companionRole}>
                    Website guide • {ACT_LABELS[currentAct]} ✨
                  </p>
                </div>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setOpen(false)}
                aria-label="Close companion drawer"
              >
                <X size={15} />
              </button>
            </div>

            <div ref={listRef} className={styles.messages}>
              <div className={styles.msgBot}>
                <p>{welcomeGreeting}</p>
              </div>
              {messages.map((turn) => (
                <div
                  key={turn.id}
                  className={turn.sender === 'bot' ? styles.msgBot : styles.msgUser}
                >
                  <p>{turn.text}</p>
                  {turn.sender === 'bot' &&
                    turn.suggestedAction &&
                    onNavigateAct &&
                    turn.suggestedAction.targetAct !== currentAct && (
                      <button
                        type="button"
                        className={styles.actionJumpBtn}
                        onClick={() => handleActionJump(turn.suggestedAction!.targetAct)}
                      >
                        <span>{turn.suggestedAction.label}</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </button>
                    )}
                </div>
              ))}
              {isSending && <div className={styles.msgBot}>Twinkling a thought… ✨</div>}
            </div>

            <div className={styles.chips}>
              {EXPERIENCE_CONTENT.companion.quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className={styles.chip}
                  onClick={() => void sendMessage(prompt)}
                  disabled={isSending}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form
              className={styles.form}
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
            >
              <input
                type="text"
                className={styles.input}
                placeholder="Ask anything about this website…"
                value={input}
                maxLength={500}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Message Bobo's Little Messenger"
              />
              <button
                type="submit"
                className={styles.sendBtn}
                disabled={isSending || !input.trim()}
                aria-label="Send message"
              >
                <Send size={15} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isOpen && activeWhisper && (
          <motion.button
            type="button"
            className={styles.whisperBubble}
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            onClick={() => setOpen(true)}
          >
            {activeWhisper}
          </motion.button>
        )}
      </AnimatePresence>

      <button
        type="button"
        className={styles.orbButton}
        onClick={() => setOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={`Open ${EXPERIENCE_CONTENT.companion.name}`}
        title={EXPERIENCE_CONTENT.companion.name}
      >
        <span className={styles.orbHalo} aria-hidden="true" />
        <span className={styles.orbFace} aria-hidden="true">
          <span className={styles.orbEyes}>
            <span className={`${styles.eye} ${mood === 'happy' ? styles.eyeHappy : ''}`} />
            <span className={`${styles.eye} ${mood === 'happy' ? styles.eyeHappy : ''}`} />
          </span>
          <span className={styles.orbSmile} />
        </span>
      </button>
    </aside>
  );
}
