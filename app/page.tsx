import Landing from "../components/landing/landing";
import Navbar from "../components/landing/Navbar";
import WhatWeDo from "../components/landing/WhatWeDo";
import About from "../components/landing/About"

export default function Home() {
  return (
    <>
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <Landing/>
      <Navbar/>
      <WhatWeDo/>
      <About/>
      
      
      
    </div>
    
    </>
  );
}
