import { Sparkles, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatHeaderProps {
  jobName?: string;
  target?: string;
  canReset: boolean;
  onReset: () => void;
  onClose?: () => void;
}

export function ChatHeader({ jobName, target, canReset, onReset, onClose }: ChatHeaderProps) {
  return (
    <div className="chat-header">
      <div className="chat-header-brand min-w-0">
        <div className="chat-header-icon">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h3 className="chat-header-title">Ask the comments</h3>
          <p className="truncate text-xs text-muted-foreground">
            {jobName ? <>About <span className="font-medium text-foreground">{jobName}</span>{target ? <span className="font-mono"> · {target}</span> : null}</> : "No analysis selected"}
          </p>
        </div>
      </div>
      <div className="chat-header-actions">
        <Button type="button" variant="ghost" size="icon-sm" onClick={onReset} disabled={!canReset} title="New conversation" aria-label="New conversation">
          <RotateCcw />
        </Button>
        {onClose && (
          <Button type="button" variant="ghost" size="icon-sm" onClick={onClose} title="Close" aria-label="Close assistant">
            <X />
          </Button>
        )}
      </div>
    </div>
  );
}
