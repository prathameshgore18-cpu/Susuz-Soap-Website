import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Luxury from "@/components/Luxury";
import Combos from "@/components/Combos";
import SkinQuiz from "@/components/SkinQuiz";
import Shop from "@/components/Shop";
import Hampers from "@/components/Hampers";
import Ingredients from "@/components/Ingredients";
import Reviews from "@/components/Reviews";
import Footer, { Faq, InstaBand } from "@/components/Footer";
import { GoldStory, HairRitual, Story, CollectionBanner } from "@/components/Features";
import CartDrawer from "@/components/CartDrawer";
import ProductModal from "@/components/ProductModal";
import { Toast, MobileBar, FloatingWhatsApp } from "@/components/Extras";
import StructuredData from "@/components/StructuredData";

export default function Home() {
  return (
    <>
      <StructuredData />
      <Header />
      <main>
        <Hero />
        <div className="marquee" aria-hidden="true">
          <div className="marquee__track">
            {[0, 1].map((k) => (
              <span key={k} className="marquee__set">
                {["Swarna Bhasma", "Kesar", "Chandan", "Manjishta", "Neem", "Tulsi", "Lodhra", "Bhringraj", "Amalaki", "Multani Mitti"].map((w) => (
                  <span key={w}>{w}<i>✦</i></span>
                ))}
              </span>
            ))}
          </div>
        </div>
        <Luxury />
        <Combos />
        <SkinQuiz />
        <GoldStory />
        <Shop />
        <CollectionBanner />
        <HairRitual />
        <Hampers />
        <Ingredients />
        <Story />
        <Reviews />
        <InstaBand />
        <Faq />
      </main>
      <Footer />
      <CartDrawer />
      <ProductModal />
      <Toast />
      <MobileBar />
      <FloatingWhatsApp />
    </>
  );
}
