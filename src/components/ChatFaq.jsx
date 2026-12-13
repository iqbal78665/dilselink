import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircleHeart, Send } from 'lucide-react';

const FAQ_ITEMS = [
  {
    id: 'free',
    question: 'Is it really completely free?',
    answer:
      'Yes—100% free with zero hidden paywalls, watermarks, or checkout screens. Create as many birthday, love, or apology links as you want and share them right away.',
  },
  {
    id: 'pin',
    question: 'Can I add a secret PIN?',
    answer:
      'Absolutely! You can lock any gift behind a 4-digit or 6-digit secret PIN with a custom hint—like your anniversary date or the coffee shop where you met.',
  },
  {
    id: 'phone',
    question: 'Will it work on any phone?',
    answer:
      'Yes. Every DilSeLink gift opens cleanly inside WhatsApp, Instagram, Safari, or Chrome on any Android, iPhone, or desktop—no app download required.',
  },
  {
    id: 'media',
    question: 'Can I add photos & voice?',
    answer:
      'You can upload your favorite photos directly in the builder (we gently compress them right in your browser so the link stays snappy) and pair them with handwritten captions and letters.',
  },
];

const REACTION_CARDS = [
  {
    sender: 'Meera Kapoor',
    channel: 'WhatsApp reaction',
    quote: '“I tapped the wax seal and actually cried at my desk. Best birthday link anyone has ever sent me.”',
    time: '9:14 AM',
  },
  {
    sender: 'Arjun & Rhea',
    channel: 'Instagram DM',
    quote: '“She guessed the 4-digit PIN on the second try and replayed the arrow game three times.”',
    time: '8:42 PM',
  },
  {
    sender: 'Nadia Tan',
    channel: 'WhatsApp reaction',
    quote: '“Took me five minutes on my phone before boarding a flight, and it looked like a handmade scrapbook.”',
    time: '11:05 PM',
  },
];

export default function ChatFaq() {
  const [messages, setMessages] = useState([
    {
      id: 'intro',
      role: 'bot',
      text: 'Hi! Tap any question below and I will answer right away.',
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const handleAsk = (item) => {
    if (isTyping) return;
    setMessages((prev) => [
      ...prev,
      { id: `${item.id}-q-${Date.now()}`, role: 'user', text: item.question },
    ]);
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        { id: `${item.id}-a-${Date.now()}`, role: 'bot', text: item.answer },
      ]);
    }, 550);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Social Proof Reaction Cards */}
      <div className="lg:col-span-5 space-y-4">
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-text)] mb-2">
            Real Reactions
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-main)] text-balance">
            Notes people keep on their home screens
          </h2>
        </div>

        <div className="space-y-3.5">
          {REACTION_CARDS.map((card) => (
            <div
              key={card.sender}
              className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border-main)] p-4 sm:p-5 shadow-sm"
            >
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2 gap-2">
                <span className="font-semibold text-[var(--text-main)]">{card.sender}</span>
                <span>
                  {card.channel} · {card.time}
                </span>
              </div>
              <p className="text-sm text-[var(--text-sub)] leading-relaxed">{card.quote}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Interactive "Ask Us Anything" Chat Widget */}
      <div className="lg:col-span-7 bg-[var(--bg-card)] rounded-3xl border border-[var(--border-main)] shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-soft)]/55 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[var(--bg-soft)] border border-[var(--color-accent)]/35 text-[var(--color-primary-text)] flex items-center justify-center">
              <MessageCircleHeart className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-main)]">Ask Us Anything</h3>
              <p className="text-xs text-[var(--text-muted)]">Instant answers about DilSeLink</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[var(--color-primary-text)]">100% Free</span>
        </div>

        {/* Message thread */}
        <div className="p-5 space-y-3 max-h-[290px] overflow-y-auto bg-[var(--bg-page)]/75">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)] rounded-br-sm font-medium'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--text-main)] rounded-bl-sm shadow-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-2xl rounded-bl-sm px-4 py-3 inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          )}
        </div>

        {/* Question bubbles */}
        <div className="p-4 sm:p-5 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <p className="text-xs font-medium text-[var(--text-muted)] mb-3">Tap a question to ask:</p>
          <div className="flex flex-wrap gap-2">
            {FAQ_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleAsk(item)}
                className="min-h-[44px] px-3.5 py-2 rounded-full bg-[var(--bg-page)] hover:bg-[var(--bg-soft)] border border-[var(--border-main)] hover:border-[var(--color-accent)]/60 text-xs sm:text-[13px] font-medium text-[var(--text-main)] hover:text-[var(--color-primary-text)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{item.question}</span>
                <Send className="w-3 h-3 opacity-65 shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
