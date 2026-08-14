import { MdOutlineRocketLaunch } from "react-icons/md";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";

function Cta() {
  const navigate = useNavigate();
  return (
    <section className="px-6 py-8 ">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className=" mx-auto max-w-6xl rounded-[32px] p-8 md:p-12 overflow-hidden shadow-2xl bg-black"
      >
        <div className="flex flex-col-reverse items-center gap-10 lg:flex-row ">
          {/* Left Content */}
          <div className="flex-1 text-center lg:text-left">
            <h2 className="mt-6 text-3xl font-bold text-white md:text-5xl">
              Ready to Crack Your
              <span className="block bg-gradient-to-r from-green-600 to-blue-400 bg-clip-text text-transparent">
                Next Interview?
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-slate-300 leading-8">
              Practice realistic AI interviews, receive instant feedback,
              improve communication skills, and build confidence before your
              actual interview.
            </p>

            <button className="mt-8 flex items-center gap-2 rounded-full bg-green-500 px-6 py-3 font-semibold text-white transition hover:bg-green-600 lg:mx-0 mx-auto cursor-pointer"
            onClick={() => navigate("/auth")}
            >
              <MdOutlineRocketLaunch size={22} />
              Get Started
            </button>
          </div>

          {/* Right Video */}
          <div className="flex-1 flex justify-center">
            <video
              src="/animate.mp4"
              autoPlay
              loop
              muted
              playsInline
              controls={false}
              controlsList="nodownload"
              disablePictureInPicture
              onContextMenu={(e) => e.preventDefault()}
              className="w-full max-w-[650px] rounded-3xl"
            />
          </div>
        </div>{" "}
      </motion.div>
    </section>
  );
}

export default Cta;
