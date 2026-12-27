import Header from "../components/Header";
import { Hero, JourneyFinder, Destinations, SignatureJourneys, Interests, People, OurStory, Philosophy, ResponsibleTravel, Landscapes, TravelInspiration, PlanJourney, Footer, WhatsAppLink } from "../components/HomeSections";

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header />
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
        <PlanJourney />
      </main>
      <Footer />
      <WhatsAppLink />
    </>
  );
}
