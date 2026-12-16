
"use client";

import { Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useSelectedJobId } from "@/hooks/useSelectedJob";
import { useExportReport } from "@/hooks/use-exportReport";
import { toast } from "@/lib/notify";

export default function Welcome() {
  const { name } = useCurrentUser();
  const { expLoading, exportRep } = useExportReport();
  const id = useSelectedJobId();

  const handleExport = async (format: "CSV" | "XLSX" | "JSON") => {
    try {
      await exportRep(id, format);

      toast.success("Report exported successfully!", {
        duration: 3000,
      });
    } catch (error) {
      toast.error("Export Failed", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong",
        duration: 4000,
      });
    }
  };

  return (
    <section className="relative grid min-w-0 grid-cols-1 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-border via-primary/50 to-amber-100/70 shadow-sm lg:grid-cols-3">

      <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-[65%] rounded-full bg-primary/40 blur-3xl" />

      <div className="relative z-10 flex min-h-[220px] min-w-0 flex-col justify-center gap-4 p-6 sm:p-8 lg:col-span-2">

        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            hi{name ? `, ${name}` : ""} 👋
          </h1>
        </div>

        <p className="max-w-md text-sm leading-6 text-muted-foreground">
          Stay informed with today&apos;s analytics. Get a quick
          snapshot of key statistics.
        </p>

        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  disabled={expLoading}
                  className="h-10 gap-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-5 font-medium shadow-sm transition-all hover:shadow-md dark:to-amber-500"
                >
                  <Download className="size-4" />
                  {expLoading ? "Exporting..." : "Export data"}
                </Button>
              }
            />

            <DropdownMenuContent
              align="start"
              className="w-44 rounded-xl"
            >
              <DropdownMenuItem
                onClick={() => handleExport("CSV")}
              >
                Export as CSV
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => handleExport("XLSX")}
              >
                Export as XLSX
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => handleExport("JSON")}
              >
                Export as JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
            <Sparkles className="size-3.5 text-primary" />
            Your analytics workspace
          </div>
        </div>
      </div>
    </section>
  );
}
