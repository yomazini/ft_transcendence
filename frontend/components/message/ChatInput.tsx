"use client";

import { useState } from "react";
import { Send, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  PromptInput,
  PromptInputActions,
  PromptInputTextarea,
} from "@/components/ui/prompt-input";

interface ChatInputProps {
  onSend: (text: string) => void;
  isLoading: boolean;
  onStop?: () => void;
}

export function ChatInput({ onSend, isLoading, onStop }: ChatInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = () => {
    if (!input.trim() || isLoading) return;
    onSend(input.trim());
    setInput("");
  };

  return (
    <footer className="chat-footer">
      <PromptInput
        value={input}
        onValueChange={setInput}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        maxHeight={160}
        className="chat-input"
      >
        <PromptInputTextarea
          placeholder={
            isLoading
              ? "Reading the comments…"
              : "Ask about this analysis…"
          }
        />
        <PromptInputActions className="chat-send">
          {isLoading ? (
            <Button type="button" size="icon-sm" variant="secondary" onClick={onStop} aria-label="Stop answering">
              <Square />
            </Button>
          ) : (
            <Button type="button" size="icon-sm" onClick={handleSubmit} disabled={!input.trim()} aria-label="Send message">
              <Send />
            </Button>
          )}
        </PromptInputActions>
      </PromptInput>
    </footer>
  );
}
