type MenuSetupNoticeProps = {
  message: string;
};

export function MenuSetupNotice({ message }: MenuSetupNoticeProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-12">
      <section className="w-full max-w-2xl rounded-lg border border-red-200 bg-white p-6 shadow-soft">
        <p className="text-sm font-bold uppercase tracking-wide text-red-700">Setup required</p>
        <h1 className="mt-3 text-3xl font-black text-brand-ink">Database setup required</h1>
        <p className="mt-4 text-base leading-7 text-stone-700">{message}</p>
        <pre className="mt-5 overflow-x-auto rounded-md bg-stone-950 p-4 text-sm font-semibold text-white">
          npm run db:setup
        </pre>
      </section>
    </main>
  );
}
