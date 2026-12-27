import { PublishedHome, GuestStories } from "../components/PublishedHome";
import Header from "../components/Header";
import { Hero, JourneyFinder, Destinations, SignatureJourneys, Interests, People, OurStory, Philosophy, ResponsibleTravel, Landscapes, TravelInspiration, PlanJourney, Footer, WhatsAppLink } from "../components/HomeSections";

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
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
    </>
  );
}
