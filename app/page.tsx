import Landing from "../components/landing/landing";
import Navbar from "../components/landing/Navbar";
import WhatWeDo from "../components/landing/WhatWeDo";
import About from "../components/landing/About";
import LearnIslam from "../components/landing/LearnIslam";
import TakeTheStep from "../components/landing/TakeTheStep";
import Outreach from "../components/landing/Outreach";
import Contact from "../components/landing/Contact";
import Footer from "../components/landing/Footer";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col items-center ">
      {/* Page Background */}
      <img
        src="../assets/bluebg.png"
        alt=""
        className="absolute inset-0 z-0 h-full w-full object-cover"
      />

      {/* Page Content */}
      <div className="relative z-10 flex w-full flex-col items-center">
        <Landing />
        <Navbar />
        <WhatWeDo />
        <About />
        <LearnIslam />
        <TakeTheStep />
        <Outreach />
        <Contact />
        <Footer />
      </div>
    </div>
  );
}
