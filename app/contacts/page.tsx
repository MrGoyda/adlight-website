import ContactsHeader from "./_components/ContactsHeader";
import ContactsClient from "./_components/ContactsClient";

export default function ContactsPage() {
  return (
    <main className="min-h-screen bg-slate-50 font-sans selection:bg-orange-500/30 text-slate-800 pb-safe overflow-x-clip antialiased">
      <ContactsHeader />
      <ContactsClient />
    </main>
  );
}
