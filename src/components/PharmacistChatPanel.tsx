import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Check, Plus, Sparkles, X } from 'lucide-react';
import {
  getPharmacistResponse,
  PharmacistFollowUp,
  STARTER_PROMPTS,
} from '../data/pharmacistAssistant';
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
  trayMedicineIds: string[];
  onClose: () => void;
  onUserSend: () => void;
  onDispenseMedicine: (medicine: Medicine) => void;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  sender: 'pharmacist',
  text: 'Good evening. Tell me what you are feeling or ask about any formulation—I can recommend options and dispense them straight to the counter tray.',
};

export const PharmacistChatPanel: React.FC<PharmacistChatPanelProps> = ({
  open,
  trayMedicineIds,
  onClose,
  onUserSend,
  onDispenseMedicine,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [dispensedIds, setDispensedIds] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 140);
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    onUserSend();
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const reply = getPharmacistResponse(trimmed);
    const rphMsg: ChatMessage = {
      id: `r-${Date.now() + 1}`,
      sender: 'pharmacist',
      text: reply.text,
      dispenseItems: reply.dispenseItems,
      followUp: reply.followUp,
    };

    setMessages((prev) => [...prev, userMsg, rphMsg]);
    setInput('');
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
          aria-label="Pharmacist Consultation"
          initial={{ opacity: 0, x: 22, y: 10, scale: 0.97 }}
          animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: 18, y: 8, scale: 0.97 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-6 bottom-20 z-30 flex w-[368px] max-w-[calc(100vw-3rem)] max-h-[min(510px,calc(100vh-156px))] flex-col overflow-hidden rounded-[18px] border border-white/[0.11] bg-[#111312]/[0.86] text-[#F5F3EE] backdrop-blur-2xl shadow-[0_32px_80px_-16px_rgba(0,0,0,0.58)]"
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#DFC088]/35 bg-[#DFC088]/10 text-[#DFC088]">
                <svg width="9" height="9" viewBox="0 0 11 11" fill="none" aria-hidden="true">
                  <path
                    d="M5.5 0.75V10.25M0.75 5.5H10.25"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="square"
                  />
                </svg>
              </span>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F5F3EE]">
                  Pharmacist Consultation
                </div>
                <div className="mt-0.5 text-[10px] tracking-[0.04em] text-[#F5F3EE]/50">
                  Registered Pharmacist · Counter 01
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close pharmacist consultation"
              className="-mr-1 p-1 text-[#F5F3EE]/50 transition-colors hover:text-[#F5F3EE] focus:outline-none"
            >
              <X className="h-4 w-4 stroke-[1.6]" />
            </button>
          </div>

          {/* Conversation Thread */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-[13px] px-3.5 py-2.5 text-[13px] leading-[1.5] ${
                    msg.sender === 'user'
                      ? 'bg-[#F5F3EE] text-[#141413] font-medium'
                      : 'border border-white/[0.08] bg-white/[0.05] text-[#F5F3EE]/92'
                  }`}
                >
                  {msg.text}
                </div>

                {/* One-click 3D Dispense Suggestion Chips */}
                {msg.sender === 'pharmacist' &&
                  msg.dispenseItems &&
                  msg.dispenseItems.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 max-w-[94%]">
                      {msg.dispenseItems.map((med) => {
                        const placed = isOnTray(med.id);
                        return (
                          <button
                            key={med.id}
                            type="button"
                            onClick={() => handleDispenseClick(med)}
                            className={`flex items-center gap-1.5 rounded-[9px] border px-2.5 py-1.5 text-[11.5px] font-medium tracking-[-0.01em] transition-all focus:outline-none ${
                              placed
                                ? 'border-[#6EA88A]/40 bg-[#1E4335]/60 text-[#D9EFE2]'
                                : 'border-[#DFC088]/35 bg-[#DFC088]/[0.12] text-[#F5EAD3] hover:border-[#DFC088]/70 hover:bg-[#DFC088]/[0.22] active:scale-[0.98]'
                            }`}
                          >
                            {placed ? (
                              <Check className="h-3 w-3 shrink-0 text-[#86D2A8]" />
                            ) : (
                              <Plus className="h-3 w-3 shrink-0 text-[#DFC088]" />
                            )}
                            <span>
                              {placed
                                ? `On Tray · ${med.name}`
                                : `Dispense ${med.name} to Tray`}
                            </span>
                            {!placed && (
                              <span className="ml-0.5 text-[10.5px] text-[#F5EAD3]/60 tabular-nums">
                                ${med.price.toFixed(2)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                {/* Contextual Pharmacist Follow-Up Prompt */}
                {msg.sender === 'pharmacist' && msg.followUp && (
                  <button
                    type="button"
                    onClick={() => handleDispenseClick(msg.followUp!.medicine)}
                    className="mt-1.5 flex items-center gap-1.5 rounded-[9px] border border-white/[0.10] bg-white/[0.03] px-2.5 py-1.5 text-left text-[11px] text-[#F5F3EE]/70 transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-[#F5F3EE] focus:outline-none"
                  >
                    <Sparkles className="h-3 w-3 shrink-0 text-[#DFC088]" />
                    <span>{msg.followUp.prompt}</span>
                  </button>
                )}
              </div>
            ))}

            {/* 3 Subtle Starter Prompt Chips when first opened */}
            {messages.length === 1 && (
              <div className="pt-1">
                <div className="mb-2 text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#F5F3EE]/40">
                  Suggested Questions
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="rounded-full border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-[11.5px] text-[#F5F3EE]/80 transition-colors hover:border-white/30 hover:bg-white/[0.10] hover:text-white focus:outline-none"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex shrink-0 items-center gap-2 border-t border-white/[0.08] bg-black/25 px-3.5 py-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about symptoms, dosage, or stock…"
              className="flex-1 bg-transparent px-1.5 text-[13px] text-[#F5F3EE] placeholder:text-[#F5F3EE]/38 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message to pharmacist"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5F3EE] text-[#141413] transition hover:bg-white active:scale-95 disabled:opacity-25 focus:outline-none"
            >
              <ArrowUp className="h-4 w-4 stroke-[2]" />
            </button>
          </form>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
