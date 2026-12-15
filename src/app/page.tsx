export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl min-w-0 flex-1 flex-col justify-center gap-4 px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">order-guard</h1>
      <p className="text-neutral-700 dark:text-neutral-300">
        Flags risky cash-on-delivery orders — repeat-return customers, mismatched phone/address
        patterns — before you ship them. The risk engine is in active development; the upload
        screen isn&apos;t built yet. See{" "}
        <a href="https://github.com/Borhan-Dipto/order-guard/blob/main/ROADMAP.md" className="underline">
          ROADMAP.md
        </a>{" "}
        for progress.
      </p>
    </main>
  );
}
