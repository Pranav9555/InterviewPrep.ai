import Sparkle from "../assets/AI.svg";
import { MdOutlineRocketLaunch } from "react-icons/md";
import { LuCircleHelp } from "react-icons/lu";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";

function Hero() {
  const navigate = useNavigate();
  return (
    <section
      className="min-h-screen w-full flex items-center justify-center flex-col lg:flex-row gap-12  px-6 sm:px-8 lg:px-12 py-4 mx-auto max-w-7xl mt-12"
      id="home"
    >
      {/* left section  */}
      <div className="left-section w-full lg:w-1/2 ">
        {/* badge  */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mt-12 sm:mt-4 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 text-sm font-medium text-green-700 backdrop-blur-sm"
        >
          <img
            loading="lazy"
            src={Sparkle}
            alt="sparkles"
            className="w-12 h-12"
          />
          <span className="font-[Plus_Jakarta_Sans]   font-extrabold leading-tight tracking-tight">
            AI Powered smart interview platform
          </span>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.7,
            delay: 0.2,
            ease: "easeOut",
          }}
          className="text-4xl sm:text-5xl lg:text-7xl mt-2 p-2 font-semibold tracking-tight"
        >
          Practice with AI.
          <br />
          Interview with
          <span className="block bg-gradient-to-r from-green-500 to-blue-500 bg-clip-text text-transparent">
            Confidence
          </span>
        </motion.h1>

        <p className="mt-6 max-w-xl text-lg leading-8 text-gray-600">
          Practice realistic interviews with AI, receive instant feedback,
          improve communication, and track your progress.
        </p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="buttons p-5 flex flex-col lg:flex-row gap-3"
        >
          <button className="premium-btn  relative overflow-hidden flex items-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-800 px-5 sm:px-7 py-3 text-sm sm:text-base text-white font-semibold shadow-lg shadow-green-500/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-green-500/20 active:scale-95"
          onClick={() => navigate("/auth")}
          >
            <MdOutlineRocketLaunch size={24} />
            Start Free Interview
          </button>
          <button
            onClick={() =>
              document.getElementById("works")?.scrollIntoView({
                behavior: "smooth",
              })
            }
            className=" premium-btn relative flex items-center justify-center gap-2 overflow-hidden rounded-full border border-neutral-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-sm transition-colors duration-300 hover:border-green-300 hover:text-green-700 sm:px-7 sm:text-base"
          >
            <LuCircleHelp />
            How its work
          </button>
        </motion.div>
      </div>
      {/* right section  */}
      <div className="w-full lg:w-[55%] mb-12">
        <video
          src="./interview.mp4"
          autoPlay
          loop
          muted
          playsInline
          controls={false}
          controlsList="nodownload"
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
          className="w-full h-auto rounded-3xl shadow-2xl"
        />
      </div>
    </section>
  );
}

export default Hero;
