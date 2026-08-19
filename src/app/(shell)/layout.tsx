import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { PeriodProvider } from "@/components/shell/PeriodContext";
import { ShellChrome } from "@/components/shell/ShellChrome";

export default async function ShellLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      <PeriodProvider>
        <ShellChrome>{children}</ShellChrome>
      </PeriodProvider>
    </div>
  );
}
