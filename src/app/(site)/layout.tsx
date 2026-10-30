import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ConciergeChat } from "@/components/layout/ConciergeChat";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { BookNowModal } from "@/components/home/BookNowModal";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
      <WhatsAppButton />
      <ConciergeChat />
      <BookNowModal />
    </>
  );
}
