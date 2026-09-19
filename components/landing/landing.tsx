import { FaLongArrowAltRight } from "react-icons/fa";

const Landing = () => {
  return (
    
    <div className=' max-h-screen relative'>
        <img src="../assets/iick front.png" alt=""  className=' object-cover block h-screen w-screen'/>
        <div className="hero-overlay absolute inset-0 bg-linear-to-r from-black/95 to-blue-900/20"></div>
        <div className='  absolute bottom-10 w-[60vw] left-5'>
            <div className=' py-1 px-2 border-cyan-400 border-2 w-fit'><span className=' font-plex italic font-bold text-orange-400'>The Islamic Information Center, Kenya</span></div>
            <h1 className=' text-cyan-300 [-webkit-text-stroke:1px_cyan] font-plex font-extrabold text-[3rem]'>YOUR FIRST STEP</h1>
            <h1 className=' text-orange-500 [-webkit-text-stroke:0.5px_indigo] font-plex font-extrabold text-[4rem]'>TO LEARNING ABOUT ISLAM</h1>
            <div className=' w-[70%] text-white font-plex italic font-bold text-md'>Committed to showing the world the beauty of Islam through authentic knowledge, sincere outreach, and meaningful engagement.</div>
            <div className=' mt-6 w-fit flex gap-4 justify-between'>
                <button className=' normal font-bold border-r-0 w-fit flex items-center  gap-2'>
                    <span>REACH OUT</span>
                    <FaLongArrowAltRight />
                </button>
                <button className=' normal font-bold border-r-0 w-fit flex items-center  gap-2'>
                    <span>VOLUNTEER</span>
                    <FaLongArrowAltRight />
                </button>
            </div>
        </div>
            
    </div>

    
  )
}

export default Landing
