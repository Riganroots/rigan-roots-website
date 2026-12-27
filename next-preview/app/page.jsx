import { preload } from "react-dom";
import { LocaleProvider, LanguageSwitcher, T } from "../components/Locale";
import { PublishedHome, GuestStories } from "../components/PublishedHome";
import Header from "../components/Header";
import { Hero, JourneyFinder, Destinations, SignatureJourneys, Interests, People, OurStory, Philosophy, ResponsibleTravel, Landscapes, TravelInspiration, PlanJourney, Footer, WhatsAppLink } from "../components/HomeSections";

export default function HomePage() {
  preload("/assets/images/treks/poon-hill.webp", {as:"image",fetchPriority:"high"});
  return (
    <LocaleProvider>
      <a className="skip-link" href="#main-content"><T>Skip to main content</T></a>
      <Header />
      <PublishedHome>
      <main id="main-content">
        <Hero />
        <JourneyFinder />
        <Destinations />
        <SignatureJourneys />
        <Interests />
        <People />
        <OurStory />
        <Philosophy />
        <ResponsibleTravel />
        <Landscapes />
        <TravelInspiration />
        <GuestStories />
        <PlanJourney />
      </main>
      </PublishedHome>
      <Footer />
      <WhatsAppLink />
      <LanguageSwitcher />
    </LocaleProvider>
  );
}
