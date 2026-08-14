import { motion } from "motion/react";
import { MdOutlineAssessment, MdWorkspacesFilled } from "react-icons/md";
import { BsClock, BsMic, BsRobot } from "react-icons/bs";

const works = [
  {
    icon: <BsRobot size={24} />,
    step: "STEP 1",
    title: "Configure Interview",
    desc: "Choose your job role, experience level, interview type, or upload your resume for personalized questions",
  },
  {
    icon: <BsMic size={24} />,
    step: "STEP 2",
    title: "AI  Powered Interview",
    desc: "Answer AI-generated HR and technical questions with voice while the interview adapts to your responses.",
  },
  {
    icon: <BsClock size={24} />,
    step: "STEP 3",
    title: "Real-Time Evaluation",
    desc: "AI analyzes confidence, answer quality, communication and technical accuracy while you speak.",
  },
  {
    icon: <MdOutlineAssessment size={24}/>,
    step: "STEP 4",
    title: "Performance Report",
    desc: "Overall score, question-wise marks and improvement suggestions."
}
];

function HowItWork() {
  return (
    <section className="min-h-screen py-4" id="works">
      <div className="my-4 flex justify-center items-center">
        <div className="backdrop-blur-sm flex items-center justify-center bg-green-50 border border-gray-900 py-2 px-4 rounded-full gap-2">
          <MdWorkspacesFilled />
          <span className=" font-bold font-[Plus_Jakarta_Sans] leading-tight tracking-tight ">
            How it Works
          </span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-4xl font-semibold tracking-wide">
          From Resume to Interview Success in Just 4 Steps
        </h2>
        <p className="text-gray-600 tracking-tighter mt-2">
          Practice personalized AI interviews, receive real-time feedback, and
          track your progress with detailed performance reports.
        </p>
      </div>

      <div className="flex flex-col md:flex-row justify-center items-center gap-10 py-12 px-8">
        {works.map((item, index) => (
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.6 + index * 0.2 }}
            key={index}
            className={`relative bg-white rounded-3xl border-2 border-green-100 hover:border-green-500 p-10 w-80 max-w-[90%] shadow-md hover:shadow-2xl transition-all duration-300 `}
          >
            
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white border-2 border-green-500 text-green-600 w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg">
              {item.icon}
            </div>
            <div className="pt-10 text-center">
              <div className="text-xs  text-green-600 font-semibold mb-2 tracking-wider">
                {item.step}
              </div>
              <h3 className="font-semibold mb-3 text-lg">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {item.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export default HowItWork;
