import { LuClipboardCheck } from "react-icons/lu";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { FaArrowLeft } from "react-icons/fa6";
import { BsChevronRight } from "react-icons/bs";
import { MdOutlineRocketLaunch } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import summaryApi from "../common";
import DashboardNavbar from "../components/DashboardNavbar";

function InterviewHistory() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);

  useEffect(() => {
    const getInterviews = async () => {
      try {
        const result = await axios.get(summaryApi.getInterviewDetails.url, {
          withCredentials: true,
        });
        setInterviews(result.data.interviews);
      } catch (error) {
        console.log(`InterviewHistory error: ${error}`);
        toast.error("Failed to load interview history");
      }
    };
    getInterviews();
  }, []);

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-emerald-50 py-10">
      <DashboardNavbar />
      <div className="mt-4 w-[90vw] lg:w-[70vw] max-w-[90vw] mx-4 lg:mx-20">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-10 w-full flex items-start gap-4 flex-wrap"
        >
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            aria-label="Go back"
            className="mt-1 p-3 rounded-full bg-white shadow hover:shadow-md transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
          >
            <FaArrowLeft className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Interview History
            </h1>
            <p className="text-gray-500 mt-2">
              Track your past interviews and performance reports
            </p>
          </div>
        </motion.div>

        {interviews.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="flex justify-center items-center flex-col gap-2 mx-auto"
          >
            <div className="flex items-center justify-center">
              <img
                src="./interview_notFound.png"
                alt="No interviews found"
                loading="lazy"
                className="w-64 h-56 object-contain"
              />
            </div>
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/interview")}
              className="mt-8 flex items-center gap-2 rounded-full bg-gradient-to-r from-green-600 to-blue-600 px-6 py-3 font-semibold text-white shadow-md shadow-green-600/20 transition hover:from-green-700 hover:to-blue-700 lg:mx-0 mx-auto cursor-pointer"
            >
              <MdOutlineRocketLaunch size={22} />
              Start Your First Interview
            </motion.button>
          </motion.div>
        )}

        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: {
              transition: {
                staggerChildren: 0.08,
              },
            },
          }}
          className="grid gap-5"
        >
          {interviews.map((item, index) => {
            const score = item.finalScore || 0;
            const scorePercentage = score * 10;

            return (
              <motion.div
                key={item._id}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  show: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.4 },
                  },
                }}
                whileHover={{ y: -2 }}
                className="group relative overflow-hidden bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300"
              >
                {/* subtle top accent */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-green-100" />

                <div className="p-5 sm:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-5">
                    {/* LEFT - Interview information */}
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      {/* Icon */}
                      <div className="shrink-0 flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-gray-900 to-gray-700 text-white font-semibold text-sm shadow-sm">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-semibold text-gray-800 truncate">
                            {item.role}
                          </h3>

                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                              item.status === "Completed"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                : "bg-amber-50 text-amber-700 border border-amber-100"
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>

                        <p className="text-sm text-gray-500 mt-1">
                          {item.experience} • {item.mode} Interview
                        </p>

                        <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                          <span>
                            {new Date(item.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </span>

                          <span>•</span>

                          <span>AI Evaluation</span>
                        </div>
                      </div>
                    </div>

                    {/* MIDDLE - Score */}
                    <div className="lg:w-48">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-gray-500">
                          Overall Performance
                        </span>

                        <span className="text-sm font-bold text-gray-800">
                          {score.toFixed(1)}/10
                        </span>
                      </div>

                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${scorePercentage}%` }}
                          transition={{
                            duration: 0.8,
                            ease: "easeOut",
                          }}
                          className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                        />
                      </div>
                    </div>

                    {/* RIGHT - Action */}
                    <div className="flex items-center justify-between lg:justify-end gap-3">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          navigate(`/interview-report/${item._id}`)
                        }
                        aria-label={`View analytics report for ${item.role} interview`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 hover:bg-green-600 text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition-all duration-300 whitespace-nowrap cursor-pointer"
                      >
                        View Report
                        <BsChevronRight
                          size={14}
                          className="transition-transform group-hover:translate-x-0.5"
                        />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}

export default InterviewHistory;
