"use client";

import { MdLocationCity } from "react-icons/md";
import { FaLocationDot } from "react-icons/fa6";
import { useState } from "react";

const About = () => {
  const [failed, setFailed] = useState(false);

  const location = {
    where: "Mombasa",
    maps: "https://www.google.com/maps/search/Mombasa,+Kenya",
    localTransport: "Matatu to Majengo => tuktuk to Masjid Qubaa",
  };

  return (
    <div
      className="relative flex w-full h-fit pb-5 sm:h-screen flex-col items-center"
      id="about"
    >
      {/* Background */}
      <img
        src="../assets/bluebg.png"
        alt=""
        className="absolute inset-0 z-10 h-full w-full object-cover"
      />

      <div className="relative z-20 mt-9">
        {/* Content */}
        <div className="text-white flex flex-col w-[90vw] justify-between">
          {/* heading */}
          <div className=" w-full pb-2 sm:pb-[10vh] left-5">
            <div className=" py-1 px-2 border-cyan-400 border-2 w-fit">
              <span className=" font-plex  font-bold text-orange-400">
                WHO ARE WE
              </span>
            </div>
            <span className=" text-cyan-300 [-webkit-text-stroke:1px_cyan] font-plex font-extrabold text-[3rem]">
              ABOUT
            </span>
            <span className=" text-orange-500 font-plex font-extrabold text-[3rem]">
              {" "}
              IICK
            </span>
          </div>

          <div className="flex flex-col [@media(min-width:850px)]:flex-row gap-5 justify-between w-[80vw] mx-auto">
            {/* WHEREABOUTS */}
            <div className="text-white flex flex-col gap-4 order-2 [@media(min-width:850px)]:order-1">
              <div className=" flex gap-2 items-center">
                <MdLocationCity className=" text-orange-400 text-center" />
                <span>MOMBASA, KENYA</span>
              </div>
              <div className=" flex gap-2 items center">
                <FaLocationDot className=" text-orange-400 text-center" />
                <span>Masjid Qubaa, Majengo</span>
              </div>
              <div>
                <a href="#">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3979.864138920686!2d39.65781054977091!3d-4.048127482106762!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x184012c8c9364939%3A0xb8a9a151b74809b9!2sMasjid%20Qubaa%20Mosque!5e0!3m2!1ssw!2ske!4v1789814120120!5m2!1ssw!2ske"
                    className="w-full border-orange-500 border-4 mt-3"
                    allowFullScreen={false}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Location"
                  />
                </a>
                <div className=" py-1 px-2 border-cyan-400 border-2 w-fit hidden sm:block mt-4">
                  <span className=" font-plex  font-bold text-orange-400">
                    CLICK THE BOX ABOVE TO GO TO MAPS
                  </span>
                </div>
              </div>
            </div>
            {/* INFORMATION */}
            <div className="w-full [@media(min-width:850px)]:w-[40vw] order-1 [@media(min-width:850px)]:order-2">
              <span>
                Islamic Information Centre Kenya (IICK) is a resource centre
                primarily serving New Muslims by providing basic Islamic courses
                and facilitating interactive interfaith dialogue. Since its
                inception, IICK has offered free daily Introduction to Islam
                classes for both men and women. It also hosts comparative
                religion training to prepare informed propagators for “Street
                Da’wah,” where trained individuals engage in one-on-one dialogue
                with people of different faiths. The centre was established to
                address the growing need for accessible Islamic learning
                facilities in Mombasa as more people embraced Islam.
              </span>
              <a href="#" className=" text-orange-400">
                Read More...
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
