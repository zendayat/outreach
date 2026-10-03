import { FaFacebook, FaInstagram, FaLongArrowAltRight } from "react-icons/fa";
import { BsTwitterX } from "react-icons/bs";
import { BiLogoGmail } from "react-icons/bi";
import { RiWhatsappFill } from "react-icons/ri";

const WhatWeDo = () => {
  const thingswedo = [
    {
      title: "Helping Reverts",
      description:
        "Supporting new Muslims with guidance, knowledge, and a welcoming community as they begin their journey in Islam.",
    },
    {
      title: "Sharing the Message",
      description:
        "Reaching people with the authentic message of Islam and creating opportunities for sincere questions and meaningful dialogue.",
    },
    {
      title: "Clarifying Misconceptions",
      description:
        "Addressing common misunderstandings about Islam through clear, authentic, and accessible information.",
    },
    {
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
        <div className="flex flex-col sm:flex-row gap-3 px-3 -mt-7">
          {thingswedo.map((thing) => (
            <div
              key={thing.title}
              className="flex flex-col py-2 items-center justify-center px-3 bg-cyan-500/65 border-2 border-orange-500 rounded-xl backdrop-blur-3xl w-[fit]"
            >
              <h3 className="text-black text-center font-plex text-xl font-bold">
                {thing.title}
              </h3>

              <div className="text-center font-plex italic font-light">
                {thing.description}
              </div>
            </div>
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
