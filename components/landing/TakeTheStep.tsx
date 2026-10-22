// import { MdCheckBoxOutlineBlank } from "react-icons/md";
// const TakeTheStep = () => {
//   return (
//     <div
//       className="relative flex w-full h-screen flex-col items-center"
//       id="take-the-step"
//     >
//       {/* Background
//       <img
//         src="../assets/bluebg.png"
//         alt=""
//         className="absolute inset-0 z-10 h-full w-full object-cover"
//       /> */}

//       <div className="relative z-20 mt-9">
//         {/* Content */}
//         <div className="text-white flex flex-col w-[90vw] mt-10 justify-between mx-auto items-center text-center">
//           {/* heading */}
//           <div className=" heading w-full pb-[5vh] text-center">
//             <div className=" py-1 px-2 border-cyan-400 border-2 w-fit mx-auto">
//               <span className=" font-plex  font-bold text-orange-400">
//                 BELIEVE IN THE TRUTH
//               </span>
//             </div>
//             <span className=" text-cyan-300 [-webkit-text-stroke:1px_cyan] font-plex font-extrabold text-[3rem]">
//               TAKE
//             </span>
//             <span className=" text-orange-500 font-aref font-extrabold text-[3rem]">
//               &nbsp;THE STEP
//             </span>
//           </div>
//           <div className=" flex flex-col gap-3">
//             <button className=" w-full md:w-[70vw] flex flex-wrap items-center justify-center border-2  border-cyan-400 rounded-sm py-3 px-12 font-plex font-bold text-orange-400">
//               DO YOU BELIEVE IN ALLAH, THE ONE TRUE GOD, CREATOR OF ALL AND THE
//               DESERVING OF WORSHIP - AND REJECT ALL OTHERS WORSHIPPED BESIDES
//               HIM?
//               {/* <MdCheckBoxOutlineBlank className=" text-orange-500 text-2xl"/> */}
//             </button>
//             <button className=" font-plex font-bold text-orange-400 w-full md:w-[70vw] flex flex-wrap items-center justify-center border-2  border-cyan-400 rounded-sm py-3 px-4 md:px-12 ">
//               DO YOU BELIEVE IN MUHAMMAD, PEACE BE UPON HIM, AS THE FINAL
//               MESSENGER OF GOD - AND BELIEVE IN ALL THE MESSENGERS SENT BY GOD
//               BEFORE HIM
//               {/* <MdCheckBoxOutlineBlank className=" text-orange-500 text-2xl"/> */}
//             </button>
//             <button className=" w-fit mx-auto flex flex-col items-center justify-center text-[#0b0257] font-['Plex_Sans',sans-serif] font-bold bg-orange-400 p-2 border-2 border-white py-3 px-4 md:px-12">
//               <span>SAY THE SHAHADA AND BE A MUSLIM</span>
//               {/* <MdCheckBoxOutlineBlank className=" text-orange-500 text-2xl"/> */}
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TakeTheStep;

"use client";

import { useState } from "react";
import {
  MdCheckBoxOutlineBlank,
  MdCheckBox,
  MdClose,
  MdPlayCircleOutline,
} from "react-icons/md";

const TakeTheStep = () => {
  const [believesInAllah, setBelievesInAllah] = useState(false);
  const [believesInMessengers, setBelievesInMessengers] = useState(false);
  const [showShahadaVideo, setShowShahadaVideo] = useState(false);

  const questionStyle =
    "relative flex w-full md:w-[70vw] items-center justify-center gap-3 rounded-sm border-2 py-4 px-5 md:px-12 font-plex font-bold transition-all duration-300";

  const acceptedStyle = "border-emerald-400 bg-emerald-500/15 text-emerald-300";

  const pendingStyle =
    "border-cyan-400 bg-[#0b0257]/90 text-orange-400 hover:bg-cyan-400/10";

  return (
    <section
      id="take-the-step"
      className="relative flex min-h-screen w-full flex-col items-center overflow-hidden py-8"
    >
      {/* Background
      <img
        src="/assets/bluebg.png"
        alt=""
        className="absolute inset-0 z-0 h-full w-full object-cover"
      />
      */}

      <div className="relative z-20 mt-9 w-full">
        <div className="mx-auto mt-10 flex w-[90vw] flex-col items-center text-center text-white">
          {/* Heading — original IICK styling */}
          <div className="heading w-full pb-[5vh] text-center">
            <div className="mx-auto w-fit border-2 border-cyan-400 px-2 py-1">
              <span className="font-plex font-bold text-orange-400">
                BELIEVE IN THE TRUTH
              </span>
            </div>

            <div className="mt-1">
              <span className="font-plex text-[3rem] font-extrabold text-cyan-300 [-webkit-text-stroke:1px_cyan]">
                TAKE
              </span>

              <span className="font-aref text-[3rem] font-extrabold text-orange-500">
                {" "}
                THE STEP
              </span>
            </div>
          </div>

          {/* Progressive Shahada steps */}
          <div className="flex w-full flex-col items-center">
            {/* STEP 1 */}
            <button
              type="button"
              aria-pressed={believesInAllah}
              onClick={() => {
                if (!believesInAllah) {
                  setBelievesInAllah(true);
                }
              }}
              className={`${questionStyle} ${
                believesInAllah ? acceptedStyle : pendingStyle
              } z-10`}
            >
              <span className="text-left">
                DO YOU BELIEVE IN ALLAH, THE ONE TRUE GOD, CREATOR OF ALL AND
                THE DESERVING OF WORSHIP — AND REJECT ALL OTHERS WORSHIPPED
                BESIDES HIM?
              </span>

              {believesInAllah ? (
                <MdCheckBox className="shrink-0 text-2xl text-emerald-400" />
              ) : (
                <MdCheckBoxOutlineBlank className="shrink-0 text-2xl text-orange-400" />
              )}
            </button>

            {/* STEP 2 — overlaps STEP 1 */}
            {believesInAllah && (
              <button
                type="button"
                aria-pressed={believesInMessengers}
                onClick={() => {
                  if (!believesInMessengers) {
                    setBelievesInMessengers(true);
                  }
                }}
                className={`${questionStyle} ${
                  believesInMessengers ? acceptedStyle : pendingStyle
                } z-20 -mt-3`}
              >
                <span className="text-left">
                  DO YOU BELIEVE IN MUHAMMAD, PEACE BE UPON HIM, AS THE FINAL
                  MESSENGER OF GOD — AND BELIEVE IN ALL THE MESSENGERS SENT BY
                  GOD BEFORE HIM?
                </span>

                {believesInMessengers ? (
                  <MdCheckBox className="shrink-0 text-2xl text-emerald-400" />
                ) : (
                  <MdCheckBoxOutlineBlank className="shrink-0 text-2xl text-orange-400" />
                )}
              </button>
            )}

            {/* STEP 3 — revealed after both answers */}
            {believesInAllah && believesInMessengers && (
              <button
                type="button"
                onClick={() => setShowShahadaVideo(true)}
                className="relative z-30 -mt-1 flex w-fit flex-col items-center justify-center gap-1 border-2 border-white bg-orange-400 px-6 py-4 font-['Plex_Sans',sans-serif] font-bold text-[#0b0257] shadow-lg transition-all duration-300 hover:scale-[1.03] hover:bg-orange-300 active:scale-95 md:px-12"
              >
                <span>SAY THE SHAHADA AND BE A MUSLIM</span>
                <span className="flex items-center gap-1 text-sm font-semibold">
                  <MdPlayCircleOutline className="text-xl" />
                  WATCH HOW TO
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SHAHADA VIDEO MODAL */}
      {showShahadaVideo && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setShowShahadaVideo(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="shahada-modal-title"
            className="relative w-full max-w-3xl border-2 border-cyan-400 bg-[#0b0257] p-4 shadow-2xl sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Close button */}
            <button
              type="button"
              aria-label="Close video"
              onClick={() => setShowShahadaVideo(false)}
              className="absolute -right-3 -top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-orange-400 text-[#0b0257] transition hover:bg-orange-300"
            >
              <MdClose className="text-2xl" />
            </button>

            <div className="mb-4 pr-8 text-left">
              <p className="font-plex text-sm font-bold tracking-widest text-orange-400">
                YOUR NEXT STEP
              </p>

              <h2
                id="shahada-modal-title"
                className="mt-1 font-plex text-2xl font-extrabold text-cyan-300 sm:text-3xl"
              >
                TAKE THE SHAHADA
              </h2>

              <p className="mt-2 font-plex text-sm leading-relaxed text-white/80">
                Watch this guide to learn how to pronounce and say the Shahada.
              </p>
            </div>

            {/* Replace this path with your actual video file */}
            <video
              className="aspect-video w-full bg-black"
              controls
              playsInline
              preload="metadata"
            >
              <source src="/videos/how-to-say-shahada.mp4" type="video/mp4" />
              Your browser does not support video playback.
            </video>

            <p className="mt-4 text-center font-plex text-sm text-white/70">
              Take your time, listen carefully, and follow along.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

export default TakeTheStep;
