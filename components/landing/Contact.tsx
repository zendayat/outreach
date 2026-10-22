"use client";
import { LuSquareUserRound } from "react-icons/lu";
import { FaEye, FaGoogle } from "react-icons/fa";
import { BsPatchQuestion, BsTwitterX, BsWhatsapp } from "react-icons/bs";
import { FaEyeSlash } from "react-icons/fa";
import { useState } from "react";
import { FaCircleQuestion } from "react-icons/fa6";

const LearnIslam = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <div
      className="relative flex w-full min-h-screen flex-col items-center"
      id="contact"
    >
      <div className="relative z-20 mt-9">
        {/* Content */}
        <div className="text-white flex flex-col w-[90vw] justify-between items-center">
          {/* heading */}
          <div className=" heading w-full pb-[5vh] text-center">
            <div className=" py-1 px-2 border-cyan-400 border-2 w-fit mx-auto">
              <span className=" font-plex  font-bold text-orange-400">
                DO YOU HAVE ANY QUESTIONS?
              </span>
            </div>
            <span className=" text-cyan-300 [-webkit-text-stroke:1px_cyan] font-plex font-extrabold text-[1.8rem] sm:text-[3rem]">
              REACH OUT
            </span>
            <span className=" text-orange-500 font-plex font-extrabold text-[1.8rem] sm:text-[3rem]">
              &nbsp;TO US
            </span>
          </div>
          <div>
            <div className="relative max-w-screen flex items-center justify-center font-sans overflow-hidden">
              {/* Login Card - More compact and shadcn-like */}
              <div className="relative w-full max-w-screen p-6 space-y-bg-black rounded-lg border border-cyan-400 shadow-zinc-900/50">
                {/* Header section with icon and title - More compact */}
                <div className="text-center space-y-3">
                  <div className="inline-flex p-2bg-zinc-900 rounded-md border border-zinc-800">
                    <BsPatchQuestion className=" text-orange-400 text-3xl" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-cyan-400">
                      ISLAMIC INFORMATION CENTER, KENYA
                    </h1>
                    <p className="text-sm text-white/75  mt-1">
                      Enter your details below
                    </p>
                  </div>
                </div>

                {/* Form - Shadcn style */}
                <form className="space-y-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="email"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-zinc-900 dark:text-zinc-50"
                    >
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      // onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="flex h-9 w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-5 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 dark:focus-visible:ring-zinc-300 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="name"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-zinc-900 dark:text-zinc-50"
                    >
                      Please Enter Your Name
                    </label>
                    <div className="relative">
                      <input
                        // type={showPassword ? "text" : "password"}
                        id="name"
                        // value={password}
                        // onChange={(e) => setPassword(e.target.value)}
                        placeholder="Your Full Name"
                        className="flex h-9 w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-5 pr-10 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 dark:focus-visible:ring-zinc-300 disabled:cursor-not-allowed disabled:opacity-50"
                      />
                      {/* <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                      >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </button> */}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <textarea
                      className=" w-full h-[40vh] resize-none"
                      placeholder="Please Type Your Question"
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="w-full text-[#0b0257] font-['Plex_Sans',sans-serif] font-bold bg-orange-400 p-2 border-2 border-white flex items-center justify-center gap-2"
                  >
                    <span>SEND QUESTION</span>
                  </button>
                </form>

                {/* Footer links - More compact */}
                {/* OR Divider - More subtle */}
                <div className="relative mt-5">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-cyan-400" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-cyan-400 px-2 text-zinc-900">
                      Or Reach Out On
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { icon: <FaGoogle /> },
                    { icon: <BsTwitterX /> },
                    { icon: <BsWhatsapp /> },
                  ].map((item, index) => (
                    <button
                      key={index}
                      className=" mt-4 flex items-center justify-center h-9 px-3 rounded-md border border-orange-400 bg-black hover:bg-cyan-400 text-orange-400 hover:text-zinc-900 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 dark:focus-visible:ring-zinc-300"
                    >
                      {item.icon}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearnIslam;
