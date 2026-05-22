import { PeriodProvider } from "@/components/shell/PeriodContext";
import { ShellChrome } from "@/components/shell/ShellChrome";

export default function ShellLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      <PeriodProvider>
        <ShellChrome>{children}</ShellChrome>
      </PeriodProvider>
    </div>
  );
}
