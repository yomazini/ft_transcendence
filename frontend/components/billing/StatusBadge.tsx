


export function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        succeeded: "bg-positive/10 text-positive",
        active: "bg-positive/10 text-positive",
        pending: "bg-warning/10 text-warning",
        failed: "bg-negative/10 text-negative",
        canceled: "bg-primary/10 text-primary",
        expired: "bg-surface-raised text-foreground",
        free: "bg-surface-raised text-foreground",
    };

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status.toLowerCase()] ?? "bg-surface-raised text-foreground"
                }`}
        >
            {status}
        </span>
    );
}