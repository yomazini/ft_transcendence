import { useState } from "react";
import { ChatMessage, Citation } from "@/types/chat";
import { ArrowBigUp, Bot, Check, Copy, RotateCw } from "lucide-react";
import { Identicon } from "@/components/brand/identicon";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Message, MessageContent } from "@/components/ui/message";

interface MessageBubbleProps {
  message: ChatMessage;
  onCitationClick: (citation: Citation) => void;
  onRetry: (message: ChatMessage) => void;
}

function scoreClass(score: number | null) {
  if (score === null) return "bg-surface-raised text-muted-foreground";
  if (score >= 0.05) return "bg-positive/10 text-positive";
  if (score <= -0.05) return "bg-negative/10 text-negative";
  return "bg-surface-raised text-muted-foreground";
}

export function MessageBubble({ message, onCitationClick, onRetry }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const { user } = useCurrentUser();
  const [copied, setCopied] = useState(false);
  const citations = message.citations ?? [];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Message className={isUser ? "chat-message chat-message-user" : "chat-message"}>
      {isUser ? (
        <Identicon seed={user?.id ?? "me"} size={32} />
      ) : (
        <Avatar className="chat-avatar">
          <AvatarFallback className="chat-avatar-fallback">
            <Bot className="w-4 h-4" />
          </AvatarFallback>
        </Avatar>
      )}

      <div className="chat-message-body">
        <MessageContent markdown={!isUser} className={`chat-bubble ${message.failed ? "border border-negative/30" : ""}`}>
          {message.content}
        </MessageContent>

        {!isUser && citations.length > 0 && (
          <div className="mt-2 flex flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Based on {citations.length} comment{citations.length === 1 ? "" : "s"}
            </span>
            {citations.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onCitationClick(c)}
                className="flex gap-2 rounded-lg border border-border bg-card p-2 text-left hover:border-primary/40"
                title="Read the full comment"
              >
                <span className="flex size-5 shrink-0 items-center justify-center rounded bg-surface-raised font-mono text-[10px] text-muted-foreground">{idx + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-xs leading-snug text-foreground">{c.text}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                    <span>u/{c.author}</span>
                    <span className="inline-flex items-center"><ArrowBigUp className="size-3" />{c.upvotes}</span>
                    {c.sentiment_score !== null && (
                      <span className={`rounded px-1 font-mono ${scoreClass(c.sentiment_score)}`}>
                        {c.sentiment_score > 0 ? "+" : ""}{c.sentiment_score.toFixed(2)}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-1 flex items-center gap-2">
          <span className="chat-timestamp">{message.timestamp}</span>
          {!isUser && !message.failed && (
            <button type="button" onClick={copy} className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground" aria-label="Copy answer">
              {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
          )}
          {message.failed && message.question && (
            <button type="button" onClick={() => onRetry(message)} className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline">
              <RotateCw className="size-3" /> Try again
            </button>
          )}
        </div>
      </div>
    </Message>
  );
}
