import { motion } from "motion/react";
import { IoSparkles } from "react-icons/io5";

const cards = [
  {
    src: "./analysis.png",
    title: "AI Answer evaluation",
    desc: "Scores communication, technical accuracy and confidence",
  },
  {
    src: "./resume.png",
    title: "Resume Based Interview",
    desc: "Project specific questions based on uploaded resume",
  },
  {
    src: "./donwload_pdf.png",
    title: "Donwloadable PDF Report",
    desc: "Detailed strengths, weaknesses and insights",
  },
  {
    src: "./History.png",
    title: "History & Analytics",
    desc: "Track progress with performance graphs and topic analysis",
  },
];

function Features() {
  return (
    <section className="min-h-screen " id="feature">
      {/* badge  */}
      <div className="my-4 flex justify-center items-center">
        <div className="backdrop-blur-sm flex items-center justify-center bg-green-50 border border-gray-900 py-2 px-4 rounded-full gap-2">
          <IoSparkles />
          <span className=" font-bold font-[Plus_Jakarta_Sans]leading-tight tracking-tight ">
            Features
          </span>
        </div>
      </div>
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-4xl font-semibold tracking-wide">
          Everything You Need to Crack Your Next Interview
        </h2>
        <p className="text-gray-600 tracking-tighter mt-2">
          InterviewPrep.AI combines AI interviews, resume analysis, voice
          recognition, and personalized feedback to help you prepare with
          confidence.
        </p>
      </div>

      <div className=" grid grid-cols-1 md:grid-cols-2  gap-10 p-10 ">
        {cards.map((card, index) => (
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 + index * 0.2 }}
            className=" border border-gray-200 shadow-sm hover:shadow-xl  hover:-translate-y-2 hover:border-green-300 rounded-3xl p-5 transition-all duration-300 bg-white"
          >
            <img
              loading="lazy"
              src={card.src}
              alt={card.title}
              className="w-full h-36 object-contain"
            />

            {/* card description */}
            <div className="flex flex-col justify-center items-center">
              <h4 className="text-2xl font-bold mt-2">{card.title}</h4>
              <p className="mt-3 text-gray-600 leading-7">{card.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export default Features;
