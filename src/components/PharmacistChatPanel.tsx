import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Check, Plus, X } from 'lucide-react';
import {
  getPharmacistResponse,
  PharmacistFollowUp,
} from '../data/pharmacistAssistant';
import { PharmacistPortrait } from './PharmacistPortrait';
import { BrandMark } from './BrandMark';
import { Medicine } from '../types';

interface ChatMessage {
  id: string;
  sender: 'pharmacist' | 'user';
  text: string;
  dispenseItems?: Medicine[];
  followUp?: PharmacistFollowUp;
}

interface PharmacistChatPanelProps {
  open: boolean;
  isFetching?: boolean;
  trayMedicineIds: string[];
  onClose: () => void;
  onUserSend: () => void;
  onDispenseMedicine: (medicine: Medicine) => void;
}

const INITIAL_GREETING =
  "Hey — I'm your Dispensary pharmacist. Tell me what you're feeling or ask about any item.";

const QUICK_PILLS = ['Headache & fever', 'Trouble sleeping', 'Daily vitamins'];

/** Minimal geometric dotted radial circle SVG (two concentric rings of crisp white dots) */
const DottedRadialIcon: React.FC<{ active: boolean }> = ({ active }) => {
  const outerDots = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { cx: 11 + Math.cos(a) * 8.4, cy: 11 + Math.sin(a) * 8.4 };
  });
  const innerDots = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    return { cx: 11 + Math.cos(a) * 4.3, cy: 11 + Math.sin(a) * 4.3 };
  });

  return (
    <motion.svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden="true"
      animate={
        active
          ? { rotate: 360, opacity: [0.65, 1, 0.65] }
          : { rotate: 0, opacity: 0.72 }
      }
      transition={
        active
          ? {
              rotate: { duration: 4.2, repeat: Infinity, ease: 'linear' },
              opacity: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' },
            }
          : { duration: 0.4 }
      }
      className="shrink-0 text-[#F5F3EE]"
    >
      {outerDots.map((d, i) => (
        <circle key={`o-${i}`} cx={d.cx} cy={d.cy} r="1.05" fill="currentColor" opacity="0.88" />
      ))}
      {innerDots.map((d, i) => (
        <circle key={`i-${i}`} cx={d.cx} cy={d.cy} r="0.95" fill="currentColor" opacity="0.58" />
      ))}
      <circle cx="11" cy="11" r="0.9" fill="currentColor" opacity="0.4" />
    </motion.svg>
  );
};

export const PharmacistChatPanel: React.FC<PharmacistChatPanelProps> = ({
  open,
  isFetching = false,
  trayMedicineIds,
  onClose,
  onUserSend,
  onDispenseMedicine,
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'info'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [dispensedIds, setDispensedIds] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const replyTimerRef = useRef<number | null>(null);

  const hasConversation = messages.length > 0;

  useEffect(() => {
    if (open && activeTab === 'chat') {
      window.setTimeout(() => inputRef.current?.focus(), 160);
    }
  }, [open, activeTab]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isReplying, open, activeTab]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    };
  }, []);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    onUserSend();
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsReplying(true);

    const reply = getPharmacistResponse(trimmed);
    replyTimerRef.current = window.setTimeout(() => {
      const rphMsg: ChatMessage = {
        id: `r-${Date.now() + 1}`,
        sender: 'pharmacist',
        text: reply.text,
        dispenseItems: reply.dispenseItems,
        followUp: reply.followUp,
      };
      setMessages((prev) => [...prev, rphMsg]);
      setIsReplying(false);
    }, 240);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleDispenseClick = (medicine: Medicine) => {
    setDispensedIds((prev) => (prev.includes(medicine.id) ? prev : [...prev, medicine.id]));
    onDispenseMedicine(medicine);
  };

  const isOnTray = (id: string) => trayMedicineIds.includes(id) || dispensedIds.includes(id);

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          role="dialog"
          aria-label="Pharmacist Concierge Consultation"
          initial={{ opacity: 0, x: -20, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: -16, y: 18, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.75 }}
          className="fixed left-6 bottom-20 z-30 flex h-[520px] max-h-[calc(100vh-120px)] w-[340px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#10100F] text-[#F5F3EE] shadow-[0_32px_80px_rgba(0,0,0,0.65)]"
        >
          {/* ===== TOP FLOATING HEADER OVERLAY (Chat | Info + Circular Close) ===== */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-4">
            <div className="pointer-events-auto flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`text-[12.5px] tracking-[-0.01em] transition-colors focus:outline-none ${
                  activeTab === 'chat'
                    ? 'font-medium text-[#F5F3EE]'
                    : 'font-normal text-white/45 hover:text-white/75'
                }`}
              >
                Chat
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('info')}
                className={`text-[12.5px] tracking-[-0.01em] transition-colors focus:outline-none ${
                  activeTab === 'info'
                    ? 'font-medium text-[#F5F3EE]'
                    : 'font-normal text-white/45 hover:text-white/75'
                }`}
              >
                Info
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close pharmacist chat"
              className="pointer-events-auto flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white/80 backdrop-blur-md transition hover:bg-white/20 hover:text-white focus:outline-none"
            >
              <X className="h-3.5 w-3.5 stroke-[1.8]" />
            </button>
          </div>

          {activeTab === 'chat' ? (
            <>
              {/* ===== SEAMLESS STUDIO PORTRAIT OF OUR 3D PHARMACIST (Collapses gently once chatting) ===== */}
              <motion.div
                initial={false}
                animate={{ height: hasConversation ? 124 : 268 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="relative shrink-0 w-full overflow-hidden"
              >
                <PharmacistPortrait compact={hasConversation} />
              </motion.div>

              {/* ===== BUBBLE-FREE EDITORIAL MESSAGE STREAM ===== */}
              <div
                ref={scrollRef}
                className={`relative z-10 flex-1 overflow-y-auto px-5 ${
                  hasConversation ? 'pt-1 pb-3 space-y-4' : '-mt-6 pb-2'
                }`}
              >
                {!hasConversation ? (
                  /* Initial Editorial Greeting & 3 High-Contrast Quick Pills */
                  <div>
                    <div className="mb-1.5 text-[11.5px] font-normal text-white/45">
                      Pharmacist
                    </div>
                    <p className="text-[15px] font-normal leading-[1.45] tracking-[-0.015em] text-[#F5F3EE]">
                      {INITIAL_GREETING}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {QUICK_PILLS.map((pill, idx) => (
                        <button
                          key={pill}
                          type="button"
                          onClick={() => sendMessage(pill)}
                          className={
                            idx === 0
                              ? 'rounded-full bg-[#F5F3EE] px-4 py-2 text-[12.5px] font-medium tracking-[-0.01em] text-[#10100F] transition hover:bg-white active:scale-[0.98] focus:outline-none'
                              : 'rounded-full bg-white/[0.08] px-4 py-2 text-[12.5px] font-normal tracking-[-0.01em] text-white/75 transition hover:bg-white/[0.14] hover:text-white active:scale-[0.98] focus:outline-none'
                          }
                        >
                          {pill}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Active Conversation Thread */
                  <>
                    {messages.map((msg) =>
                      msg.sender === 'user' ? (
                        <div key={msg.id} className="flex justify-end">
                          <div className="max-w-[84%] rounded-[16px] bg-white/[0.09] px-3.5 py-2 text-[13px] leading-[1.42] text-white/90">
                            {msg.text}
                          </div>
                        </div>
                      ) : (
                        <div key={msg.id} className="flex flex-col items-start">
                          <div className="mb-1 text-[11px] font-normal text-white/40">
                            Pharmacist
                          </div>
                          <p className="text-[13.5px] font-normal leading-[1.5] tracking-[-0.01em] text-[#F5F3EE]">
                            {msg.text}
                          </p>

                          {/* Solid White Rounded-Full Inline Dispense Pills */}
                          {msg.dispenseItems && msg.dispenseItems.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {msg.dispenseItems.map((med) => {
                                const placed = isOnTray(med.id);
                                return (
                                  <button
                                    key={med.id}
                                    type="button"
                                    onClick={() => handleDispenseClick(med)}
                                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-medium tracking-[-0.01em] transition active:scale-[0.98] focus:outline-none ${
                                      placed
                                        ? 'bg-white/[0.10] text-white/75'
                                        : 'bg-[#F5F3EE] text-[#10100F] hover:bg-white'
                                    }`}
                                  >
                                    {placed ? (
                                      <Check className="h-3 w-3 shrink-0 text-[#7AD0A1]" />
                                    ) : (
                                      <Plus className="h-3 w-3 shrink-0 stroke-[2.2]" />
                                    )}
                                    <span>
                                      {placed ? `On Tray · ${med.name}` : `Dispense ${med.name}`}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* Subtle Contextual Follow-Up Pill */}
                          {msg.followUp && (
                            <button
                              type="button"
                              onClick={() => handleDispenseClick(msg.followUp!.medicine)}
                              className="mt-2 rounded-full bg-white/[0.07] px-3.5 py-1.5 text-left text-[11px] text-white/65 transition hover:bg-white/[0.13] hover:text-white focus:outline-none"
                            >
                              {msg.followUp.prompt}
                            </button>
                          )}
                        </div>
                      )
                    )}
                  </>
                )}
              </div>

              {/* ===== MINIMAL BORDERLESS BOTTOM INPUT BAR WITH DOTTED RADIAL ICON ===== */}
              <form
                onSubmit={handleSubmit}
                className="flex shrink-0 items-center gap-3 bg-[#10100F] px-5 py-4"
              >
                <DottedRadialIcon active={isReplying || isFetching} />

                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..."
                  className="flex-1 bg-transparent text-[13.5px] text-[#F5F3EE] placeholder:text-white/40 focus:outline-none"
                />

                <AnimatePresence>
                  {input.trim().length > 0 && (
                    <motion.button
                      key="send-arrow"
                      type="submit"
                      initial={{ opacity: 0, scale: 0.75 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.75 }}
                      transition={{ duration: 0.16 }}
                      aria-label="Send message"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F5F3EE] text-[#10100F] transition hover:bg-white active:scale-95 focus:outline-none"
                    >
                      <ArrowUp className="h-3.5 w-3.5 stroke-[2.2]" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </form>
            </>
          ) : (
            /* ===== MINIMAL MATTE-DARK APOTHECARY INFO SHEET ===== */
            <div className="flex flex-1 flex-col justify-between px-5 pt-16 pb-5">
              <div>
                <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/40">
                  APOTHECARY DIRECTORY
                </div>
                <div className="mt-2 flex items-center gap-2.5">
                  <BrandMark size={18} color="#F5F3EE" />
                  <h2 className="text-[20px] font-semibold leading-none tracking-[-0.025em] text-[#F5F3EE]">
                    Dispensary
                  </h2>
                </div>
                <p className="mt-2 text-[13px] leading-[1.55] text-white/65">
                  A curated 12-formulation over-the-counter botanical and clinical apothecary
                  organized across Relief, Daily Care, and First Aid bays.
                </p>

                <dl className="mt-6 border-t border-white/[0.08]">
                  <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] py-3 text-[12px]">
                    <dt className="text-white/45">Hours</dt>
                    <dd className="font-medium tabular-nums text-[#F5F3EE]">
                      Daily · 09:00 – 21:00
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] py-3 text-[12px]">
                    <dt className="text-white/45">Counter</dt>
                    <dd className="font-medium text-[#F5F3EE]">Registered Pharmacist (RPh)</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] py-3 text-[12px]">
                    <dt className="text-white/45">OTC Guidance</dt>
                    <dd className="text-right font-medium text-[#F5F3EE]">
                      Non-prescription relief only
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-[11.5px] leading-[1.5] text-white/45">
                  Prescription-only items (such as antibiotics) require a valid physician order.
                  Always consult a licensed clinician for persistent or severe symptoms.
                </p>
              </div>

              <div className="border-t border-white/[0.08] pt-3.5 text-[10px] tracking-[0.04em] text-white/35">
                Pharmacist 3D: restore50 · iMac 3D: harshidkannan · CC BY 4.0
              </div>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
