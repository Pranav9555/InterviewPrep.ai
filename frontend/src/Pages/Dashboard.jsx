import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  FaClipboardList,
  FaChartLine,
  FaFire,
  FaArrowRight,
} from "react-icons/fa";
import { MdOutlineRocketLaunch } from "react-icons/md";
import CoinLogo from "../assets/coin.png";
import DashboardNavbar from "../components/DashboardNavbar";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import axios from "axios";
import summaryApi from "../common";
import { toast } from "sonner";

function Dashboard({ loading = false }) {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const reduced = useReducedMotion();
  const [maxScore, setMaxScore] = useState(0);

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduced ? 0 : 0.08 } },
  };
  const item = {
    hidden: { opacity: 0, y: reduced ? 0 : 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const [interviews, setInterviews] = useState([]);

  useEffect(() => {
    const getInterviews = async () => {
      try {
        const result = await axios.get(summaryApi.getInterviewDetails.url, {
          withCredentials: true,
        });
        const interviews = result.data.interviews || [];

        setMaxScore(
          interviews.length > 0
            ? Math.max(...interviews.map((item) => item.finalScore || 0))
            : 0,
        );

        setInterviews(interviews);
      } catch (error) {
        toast.error("Failed to get interview Details");
      }
    };
    getInterviews();
  }, []);

  const statCards = [
    {
      label: "Total Interviews",
      value: interviews.length,
      icon: <FaClipboardList size={18} />,
    },
    {
      label: "Highest Score",
      value: `${maxScore}/10`,
      icon: <FaChartLine size={18} />,
    },
    {
      label: "Credits Remaining",
      value: userData?.user?.credits ?? 0,
      icon: <img src={CoinLogo} alt="" className="w-[18px] h-[18px]" />,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-4">
      <DashboardNavbar />

      <main className="px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
        <div className="max-w-6xl mx-auto">
          {/* header */}
          <motion.div
            initial={{ opacity: 0, y: reduced ? 0 : -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Welcome , {userData?.user?.name || "User"}
            </h1>
            <p className="text-gray-500 mt-1 text-sm sm:text-base">
              Here's how your interview prep is going.
            </p>
          </motion.div>

          {/* stats row */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8"
          >
            {statCards.map((stat) => (
              <motion.div
                key={stat.label}
                variants={item}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
              >
                {loading ? (
                  <div className="animate-pulse space-y-3">
                    <div className="h-8 w-8 rounded-lg bg-gray-100" />
                    <div className="h-6 w-16 rounded bg-gray-100" />
                    <div className="h-3 w-24 rounded bg-gray-100" />
                  </div>
                ) : (
                  <>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-green-50 to-blue-50 text-green-700 mb-3">
                      {stat.icon}
                    </div>
                    <p className="text-2xl font-bold text-gray-800">
                      {stat.value}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-400 mt-1">
                      {stat.label}
                    </p>
                  </>
                )}
              </motion.div>
            ))}
          </motion.div>

          {/* quick actions */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8"
          >
            <motion.button
              type="button"
              variants={item}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/interview")}
              className="flex items-center gap-4 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-left hover:border-green-200 hover:shadow-md transition"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-600 to-blue-600 text-white">
                <MdOutlineRocketLaunch size={22} />
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-gray-800">Start Interview</p>
                <p className="text-sm text-gray-400">
                  Begin a new AI mock interview
                </p>
              </div>
              <FaArrowRight
                className="ml-auto text-gray-300 shrink-0"
                size={14}
              />
            </motion.button>

            <motion.button
              type="button"
              variants={item}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/history")}
              className="flex items-center gap-4 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-left hover:border-green-200 hover:shadow-md transition"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-50 to-blue-50 text-green-700">
                <FaClipboardList size={20} />
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-gray-800">Interview History</p>
                <p className="text-sm text-gray-400">
                  Review past interviews and reports
                </p>
              </div>
              <FaArrowRight
                className="ml-auto text-gray-300 shrink-0"
                size={14}
              />
            </motion.button>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
