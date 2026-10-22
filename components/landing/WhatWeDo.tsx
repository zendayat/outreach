import { FaFacebook, FaInstagram, FaLongArrowAltRight } from "react-icons/fa";
import { BsTwitterX } from "react-icons/bs";
import { BiLogoGmail } from "react-icons/bi";
import { RiWhatsappFill } from "react-icons/ri";

const WhatWeDo = () => {
  const thingswedo = [
    {
      number: "01",
      title: "Helping Reverts",
      description:
        "Supporting new Muslims with guidance, knowledge, and a welcoming community as they begin their journey in Islam.",
    },
    {
      number: "02",
      title: "Sharing the Message",
      description:
        "Reaching people with the authentic message of Islam and creating opportunities for sincere questions and meaningful dialogue.",
    },
    {
      number: "03",
      title: "Clarifying Misconceptions",
      description:
        "Addressing common misunderstandings about Islam through clear, authentic, and accessible information.",
    },
    {
      number: "04",
      title: "Teaching Islam",
      description:
        "Providing accessible lessons and educational resources to help Muslims and those interested in Islam learn and grow in knowledge.",
    },
  ];

  return (
    <div className="relative flex flex-col items-center">
      <img
        src="../assets/bluebg.png"
        alt=""
        className="absolute inset-0 z-20 block h-full w-full object-cover"
      />

      <div className="relative mt-0 flex flex-col items-center z-30 pb-10">
        <div className="-mt-7 grid w-full grid-cols-1 gap-3 px-3 sm:grid-cols-2 lg:grid-cols-4">
          {thingswedo.map((thing) => (
            <article
              key={thing.title}
              className="group relative flex min-w-0 flex-col items-center overflow-hidden rounded-xl border-2 border-orange-500/90 bg-cyan-400/70 px-4 py-5 text-center shadow-[0_5px_0_rgba(249,115,22,0.25)] backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:border-orange-300 hover:bg-cyan-300/80 hover:shadow-[0_10px_24px_rgba(0,0,0,0.25)]"
            >
              <span
                aria-hidden="true"
                className="absolute right-0 top-0 h-12 w-12 -translate-y-1/2 translate-x-1/2 rotate-45 bg-orange-400/50 transition-colors duration-300 group-hover:bg-orange-300/80"
              />

              <div className="mb-3 flex w-full items-center gap-3">
                <span className="font-plex text-xs font-extrabold tracking-[0.2em] text-[#0b0257]/65">
                  {thing.number}
                </span>
                <span className="h-px flex-1 bg-[#0b0257]/25 transition-colors duration-300 group-hover:bg-orange-700/60" />
              </div>

              <h3 className="mb-3 font-plex text-xl font-extrabold leading-tight text-[#0b0257]">
                {thing.title}
              </h3>

              <p className="font-plex text-sm font-medium leading-relaxed text-[#0b0257]/90">
                {thing.description}
              </p>

              <span
                aria-hidden="true"
                className="mt-4 h-1 w-10 rounded-full bg-orange-500 transition-all duration-300 group-hover:w-16 group-hover:bg-orange-600"
              />
            </article>
          ))}
        </div>

        <div className="mt-7">
          <button className="mx-5 text-[#0b0257] font-['Plex_Sans',sans-serif] font-bold bg-orange-400 p-2 border-2 border-white w-[40vw] flex items-center justify-center gap-2">
            <span>VOLUNTEER</span>
            <FaLongArrowAltRight />
          </button>
        </div>

        <div className="mt-9 flex justify-between w-[70%] sm:w-[30%]">
          <FaInstagram className="text-red-500 text-2xl hover:text-3xl hover:-translate-y-1" />
          <FaFacebook className="text-blue-500 text-2xl hover:text-3xl hover:-translate-y-1" />
          <BsTwitterX className="text-blue-500 text-2xl hover:text-3xl hover:-translate-y-1" />
          <BiLogoGmail className="text-orange-500 text-2xl hover:text-3xl hover:-translate-y-1" />
          <RiWhatsappFill className="text-green-500 text-2xl hover:text-3xl hover:-translate-y-1" />
        </div>
      </div>
    </div>
  );
};

export default WhatWeDo;
