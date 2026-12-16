import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { authHeaders } from "@/lib/auth";
import { RAG_ENDPOINT } from "@/lib/api/rag";
import { listJobs } from "@/lib/api/jobs";
import { ChatMessage, Citation, RagQueryRequest, RagQueryResponse } from "@/types/chat";
import { ChatHeader } from "./ChatHeader";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { CitationModal } from "./CitationModal";

interface ChatWidgetProps {
  jobId?: string;
  apiEndpoint?: string;
  onClose?: () => void;
}

const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const storageKey = (jobId: string) => `redditlens:chat:${jobId || "none"}`;

function load(jobId: string): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(storageKey(jobId));
    return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

export function ChatWidget({ jobId = "", apiEndpoint = RAG_ENDPOINT, onClose }: ChatWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const { data: jobs } = useQuery({ queryKey: ["jobs"], queryFn: listJobs, retry: false });
  const job = jobs?.find((j) => j.id === jobId);

  useEffect(() => {
    setMessages(load(jobId));
  }, [jobId]);

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey(jobId), JSON.stringify(messages.slice(-40)));
    } catch {
      return;
    }
  }, [messages, jobId]);

  const ask = async (question: string) => {
    if (!jobId) {
      setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, role: "assistant", content: "Open a finished analysis first, then ask about its comments.", timestamp: now() }]);
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setIsLoading(true);
    try {
      const res = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ job_id: jobId, query: question } satisfies RagQueryRequest),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.message ?? `the service answered ${res.status}`);
      const answer = data as RagQueryResponse;
      setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, role: "assistant", content: answer.answer, citations: answer.citations, timestamp: now() }]);
    } catch (err) {
      const stopped = err instanceof DOMException && err.name === "AbortError";
      setMessages((prev) => [...prev, {
        id: `err-${Date.now()}`,
        role: "assistant",
        content: stopped ? "Stopped. Ask again whenever you want." : `I could not answer: ${err instanceof Error ? err.message : "the analysis service is unreachable"}.`,
        timestamp: now(),
        failed: !stopped,
        question,
      }]);
    } finally {
      abortRef.current = null;
      setIsLoading(false);
    }
  };

  const handleSend = (question: string) => {
    setMessages((prev) => [...prev, { id: `user-${Date.now()}`, role: "user", content: question, timestamp: now() }]);
    void ask(question);
  };

  const handleRetry = (message: ChatMessage) => {
    if (!message.question) return;
    setMessages((prev) => prev.filter((m) => m.id !== message.id));
    void ask(message.question);
  };

  return (
    <div className="chat-widget">
      <ChatHeader jobName={job?.name} target={job?.target} onReset={() => setMessages([])} onClose={onClose} canReset={messages.length > 0} />
      <MessageList
        messages={messages}
        isLoading={isLoading}
        onCitationClick={setActiveCitation}
        onRetry={handleRetry}
        onSuggestion={handleSend}
        hasJob={Boolean(jobId)}
      />
      <ChatInput onSend={handleSend} isLoading={isLoading} onStop={() => abortRef.current?.abort()} />
      <CitationModal citation={activeCitation} onClose={() => setActiveCitation(null)} />
    </div>
  );
}
