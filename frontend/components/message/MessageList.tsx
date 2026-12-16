import { ChatMessage, Citation } from "@/types/chat";
import { MessageBubble } from "./MessageBubble";
import { MessageCircleQuestion, Sparkles } from "lucide-react";
import { Loader } from "@/components/ui/loader";
import { ChatContainerContent, ChatContainerRoot } from "@/components/ui/chat-container";
import { ScrollButton } from "@/components/ui/scroll-button";

const SUGGESTIONS = [
  "What do people like the most?",
  "What are the three biggest complaints?",
  "Which competitors do people mention?",
  "What feature do people ask for the most?",
  "Is the mood getting better or worse?",
];

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  hasJob: boolean;
  onCitationClick: (citation: Citation) => void;
  onRetry: (message: ChatMessage) => void;
  onSuggestion: (question: string) => void;
}

export function MessageList({ messages, isLoading, hasJob, onCitationClick, onRetry, onSuggestion }: MessageListProps) {
  return (
    <ChatContainerRoot className="chat-scroll">
      <ChatContainerContent className="chat-content">
        {messages.length === 0 && (
          <div className="flex flex-col items-center px-4 py-8 text-center">
            <div className="chat-empty-icon">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="mt-3 text-sm font-semibold">Ask anything about this analysis</h4>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              Answers are based on the real comments. Click a source to read the comment it came from.
            </p>
            {hasJob && (
              <ul className="mt-5 flex w-full flex-col gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => onSuggestion(s)}
                      className="flex w-full items-center gap-2 rounded-lg border border-border px-3 py-2 text-left text-sm hover:border-primary/40 hover:bg-surface-raised"
                    >
                      <MessageCircleQuestion className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} onCitationClick={onCitationClick} onRetry={onRetry} />
        ))}

        {isLoading && (
          <div className="chat-loading">
            <Loader variant="typing" size="sm" />
            <span>Reading the most relevant comments…</span>
          </div>
        )}
      </ChatContainerContent>
      <div className="chat-scroll-button">
        <ScrollButton />
      </div>
    </ChatContainerRoot>
  );
}
