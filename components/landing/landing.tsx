import { FaLongArrowAltRight } from "react-icons/fa";

const Landing = () => {
  return (
    <div className=" max-h-screen relative">
      <img
        src="../assets/iick front.png"
        alt=""
        className=" object-cover block h-screen w-screen"
      />
      <div className="hero-overlay absolute inset-0 bg-linear-to-r from-black/95 to-blue-900/20"></div>
      <div
        className="absolute left-2 sm:left-5 w-[90vw] sm:w-[60vw] z-90"
        style={{
          top: "140px",
        }}
      >
        <div className=" py-1 px-2 border-cyan-400 border-2 w-fit">
          <span className=" font-plex italic font-bold text-orange-400">
            The Islamic Information Center, Kenya
          </span>
        </div>
        <h1 className=" text-cyan-300 [-webkit-text-stroke:1px_cyan] font-plex font-extrabold text-[1.8rem] sm:text-[3rem]">
          YOUR FIRST STEP
        </h1>
        <h1 className=" text-orange-500 [-webkit-text-stroke:0.5px_indigo] font-plex font-extrabold text-[2.8rem] sm:text-[4rem]">
          TO LEARNING ABOUT ISLAM
        </h1>
        <div className=" w-full sm:w-[70%] text-white font-plex italic font-bold text-md">
          Committed to showing the world the beauty of Islam through authentic
          knowledge, sincere outreach, and meaningful engagement.
        </div>
        <div className=" mt-6 w-full sm:w-fit flex flex-col sm:flex-row gap-5 sm:gap-4 justify-between">
          <a
            href="#contact"
            className="text-cyan-300 font-plex mx-3 bg-black/50 p-2 border-2 border-white font-bold w-[70%] sm:w-fit justify-center text-center flex items-center gap-2"
          >
            <span>REACH OUT</span>
            <FaLongArrowAltRight />
          </a>

          <button className="text-cyan-300 font-plex mx-3 bg-black/50 p-2 border-4 sm:border-2 border-orange-400 font-bold w-[70%] sm:w-fit justify-center text-center flex items-center gap-2">
            <span>VOLUNTEER</span>
            <FaLongArrowAltRight />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Landing;
