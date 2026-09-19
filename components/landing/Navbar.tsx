import "../../app/globals.css";
export default function Navbar() {
    return (
        <header className="fixed top-10 left-1/2 -translate-x-1/2 w-[75vw] z-50 bg-black/65 p-3 rounded-lg border-2 border-indigo-900 text-white">

            <nav className=" flex items-center justify-between">
                <a href="/" className=" bg-white p-2 border-2  border-indigo-900 rounded-lg">
                    <img src="/assets/iick_logo2.png" alt="IIICK Logo" className=" h-10"/>

                </a>

                <div className=" w-fit m-auto relative">
                    <a href="#what-we-do" className=" text-cyan-300 font-plex mx-5">What We Do</a>
                    <a href="#about" className=" text-cyan-300 font-plex mx-5">About Us</a>
                    <a href="#outreach" className=" text-cyan-300 font-plex mx-5">Outreach</a>
                    <a href="#learn-islam" className=" text-cyan-300 font-plex mx-5">Learn Islam</a>
                    <a href="#take-the-step" className=" text-cyan-300 font-plex mx-5 bg-black/50 p-2 border-2 border-orange-400 rounded-lg text-cyan-300 font-bold">Be A Muslim</a>
                </div>

                <div>
                    <a href="/login" className=" text-cyan-300 font-plex mx-3">Login</a>
                    <a href="/signup" className=" text-cyan-300 font-plex mx-3 bg-black/50 p-2 border-2 border-white rounded-lg">Sign Up</a>
                </div>
            </nav>
            
        </header>

    );
}