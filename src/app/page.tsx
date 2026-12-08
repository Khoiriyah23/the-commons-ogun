import SmoothScroll from "@/components/SmoothScroll";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import HeroCircle from "@/components/HeroCircle";
import Why from "@/components/Why";
import WhyStory from "@/components/WhyStory";
import Gathering from "@/components/Gathering";
import GatheringScroll from "@/components/GatheringScroll";
import Belief from "@/components/Belief";
import BeliefScroll from "@/components/BeliefScroll";
import Invitations from "@/components/Invitations";
import InvitationsDoors from "@/components/InvitationsDoors";
import NextUp from "@/components/NextUp";
import NextGathering from "@/components/NextGathering";
import Gallery from "@/components/Gallery";
import Questions from "@/components/Questions";
import QuestionsCircle from "@/components/QuestionsCircle";
import ClosingCta from "@/components/ClosingCta";
import ClosingSeat from "@/components/ClosingSeat";
import ModalHost from "@/components/ModalHost";
import SiteFooter from "@/components/SiteFooter";
import FooterCircle from "@/components/FooterCircle";

// Flip to true after the first gathering, once real photos are in Gallery.tsx
const SHOW_GALLERY = false;

// New circle hero. Set to false to bring back the old hero.
const NEW_HERO = true;
const NEW_WHY = true;
const NEW_GATHERING = true;
const NEW_BELIEF = true;
const NEW_INVITES = true;
const NEW_NEXT = true;
const NEW_QUESTIONS = true;
const NEW_CLOSING = true;
const NEW_FOOTER = true;

export default function Home() {
  return (
    <SmoothScroll>
      <div className="grain" aria-hidden />
      <Nav />
      <main>
        {NEW_HERO ? <HeroCircle /> : <Hero />}
        {NEW_WHY ? <WhyStory /> : <Why />}
        {NEW_GATHERING ? <GatheringScroll /> : <Gathering />}
        {NEW_BELIEF ? <BeliefScroll /> : <Belief />}
        {NEW_INVITES ? <InvitationsDoors overlap={NEW_BELIEF} /> : <Invitations />}
        {NEW_NEXT ? <NextGathering /> : <NextUp />}
        {SHOW_GALLERY && <Gallery />}
        {NEW_QUESTIONS ? <QuestionsCircle /> : <Questions />}
        {NEW_CLOSING ? <ClosingSeat /> : <ClosingCta />}
      </main>
      {NEW_FOOTER ? <FooterCircle /> : <SiteFooter />}
      <ModalHost />
    </SmoothScroll>
  );
}
