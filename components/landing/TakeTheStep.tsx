

import { MdCheckBoxOutlineBlank } from "react-icons/md";
const TakeTheStep = () => {
 
  return (
    <div className="relative flex w-full h-screen flex-col items-center">
      {/* Background
      <img
        src="../assets/bluebg.png"
        alt=""
        className="absolute inset-0 z-10 h-full w-full object-cover"
      /> */}

      
    <div className="relative z-20 mt-9">
        {/* Content */}
        <div className="text-white flex flex-col w-[90vw] mt-10 justify-between mx-auto items-center text-center">
            {/* heading */}
            <div className=" heading w-full pb-[5vh] text-center">
                <div className=' py-1 px-2 border-cyan-400 border-2 w-fit mx-auto'><span className=' font-plex  font-bold text-orange-400'>BELIEVE IN THE TRUTH</span></div>
                <span className=' text-cyan-300 [-webkit-text-stroke:1px_cyan] font-plex font-extrabold text-[3rem]'>TAKE</span><span className=' text-orange-500 font-aref font-extrabold text-[3rem]'>&nbsp;THE STEP</span>
            </div>
            <div className=" flex flex-col gap-3">
                <button className=" w-[70vw] flex flex-wrap items-center justify-center border-2  border-cyan-400 rounded-sm py-3 px-12 font-plex font-bold text-orange-400">
                  DO YOU BELIEVE IN ALLAH, THE ONE TRUE GOD, CREATOR OF ALL AND THE DESERVING OF WORSHIP - AND REJECT ALL OTHERS WORSHIPPED BESIDES HIM?
                  {/* <MdCheckBoxOutlineBlank className=" text-orange-500 text-2xl"/> */}
                </button>
                <button className=" font-plex font-bold text-orange-400 w-[70vw] flex flex-wrap items-center justify-center border-2  border-cyan-400 rounded-sm py-3 px-12 ">
                  DO YOU BELIEVE IN MUHAMMAD, PEACE BE UPON HIM, AS THE FINAL MESSENGER OF GOD - AND BELIEVE IN ALL THE MESSENGERS SENT BY GOD BEFORE HIM
                  {/* <MdCheckBoxOutlineBlank className=" text-orange-500 text-2xl"/> */}
                </button>
                <button className=" w-fit mx-auto flex flex-col items-center justify-center text-[#0b0257] font-['Plex_Sans',sans-serif] font-bold bg-orange-400 p-2 border-2 border-white py-3 px-12">
                  <span>SAY THE SHAHADA AND BE A MUSLIM</span>
                  {/* <MdCheckBoxOutlineBlank className=" text-orange-500 text-2xl"/> */}
                </button>
            </div>
        </div>

          

          
    </div>
      
    </div>
  );
};

export default TakeTheStep;
