import {
  FaBriefcase,
  FaChartLine,
  FaFileUpload,
  FaMicrophoneAlt,
  FaUserTie,
  FaSpinner,
  FaCheckCircle,
} from "react-icons/fa";
import axios from "axios";
import { setUserData } from "../redux/userSlice";

import { useDispatch, useSelector } from "react-redux";

import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import summaryApi from "../common";
import DashboardNavbar from "./DashboardNavbar";
import { FaArrowLeft } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";

function Step1Setup({ onStart }) {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [mode, setMode] = useState("Technical");
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [resumeText, setResumeText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisDone, setAnalysisDone] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const resetResume = () => {
    setResumeFile(null);
    setAnalysisDone(false);
    setSkills([]);
    setProjects([]);
    setResumeText("");
  };

  const handleUploadResume = async () => {
    if (!resumeFile || analyzing) return;
    setAnalyzing(true);

    const formData = new FormData();
    formData.append("resume", resumeFile);

    try {
      const result = await axios.post(summaryApi.resumeUpload.url, formData, {
        withCredentials: true,
      });

      setRole(result.data.role || "");
      setExperience(result.data.experience || "");
      setProjects(result.data.projects || []);
      setSkills(result.data.skills || []);
      setResumeText(result.data.resumeText || "");

      setAnalysisDone(true);
      toast.success("Resume analyzed successfully.");
    } catch (error) {
      console.log(error);
      toast.error(
        error.response?.data?.message || "Couldn't analyze that resume. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStart = async () => {
    setLoading(true);
    try {
      const result = await axios.post(
        summaryApi.GenerateQuestions.url,
        { role, experience, mode, resumeText, projects, skills },
        { withCredentials: true }
      );

      if (userData) {
        dispatch(setUserData({ ...userData, credits: result.data.creditsLeft }));
      }
      onStart(result.data);
    } catch (error) {
      console.log(error);
      toast.error(
        error.response?.data?.message || "Couldn't start the interview. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file.");
      return;
    }
    setResumeFile(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-3">
      <DashboardNavbar />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="flex items-center justify-center px-4 py-6 sm:py-10"
      >
        <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl grid md:grid-cols-2 overflow-hidden">
          {/* left panel */}
          <motion.div
            initial={{ opacity: 0, x: -80 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="relative overflow-hidden bg-gradient-to-br from-green-50 via-white to-blue-50 p-6 sm:p-8 lg:p-12 flex flex-col justify-center"
          >
            <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-green-200/30 blur-3xl" />

            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="self-start mb-4 sm:mb-6 p-3 rounded-full bg-white shadow hover:shadow-md transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 border border-gray-300"
            >
              <FaArrowLeft className="text-gray-600" />
            </button>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-4 sm:mb-6">
              Start your AI Interview
            </h2>

            <p className="text-gray-600 mb-6 sm:mb-10 text-sm sm:text-base">
              Practice real interview scenarios with AI. Improve communication
              and technical skills.
            </p>

            <div className="space-y-3 sm:space-y-5">
              {[
                {
                  icon: <FaUserTie className="text-lg" />,
                  text: "Choose Role & experience",
                },
                {
                  icon: <FaMicrophoneAlt className="text-lg" />,
                  text: "Smart Voice Assistant",
                },
                {
                  icon: <FaChartLine className="text-lg" />,
                  text: "Performance Analytics",
                },
              ].map((item, index) => (
                <motion.div
                  key={item.text}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.15 }}
                  whileHover={{ y: -2 }}
                  className="relative flex items-center space-x-4 bg-white rounded-2xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-shadow cursor-default"
                >
                  <span className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-100 to-blue-100 text-green-700">
                    {item.icon}
                  </span>
                  <span className="text-gray-700 font-medium text-sm sm:text-base">
                    {item.text}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* right panel — form */}
          <motion.div
            className="p-6 sm:p-8 lg:p-12 bg-white"
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 sm:mb-8">
              Interview Setup
            </h2>

            <div className="space-y-4 sm:space-y-6">
              <div className="relative">
                <FaUserTie className="text-gray-400 absolute top-4 left-4" />
                <input
                  type="text"
                  placeholder="Enter Role"
                  aria-label="Role"
                  className="border border-gray-200 w-full py-3 pl-12 pr-4 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition"
                  onChange={(e) => setRole(e.target.value)}
                  value={role}
                />
              </div>
              <div className="relative">
                <FaBriefcase className="text-gray-400 absolute top-4 left-4" />
                <input
                  type="number"
                  min="0"
                  max="60"
                  placeholder="Enter experience (e.g 2)"
                  aria-label="Years of experience"
                  className="w-full py-3 pl-12 pr-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition"
                  onChange={(e) => setExperience(e.target.value)}
                  value={experience}
                />
              </div>
              <select
                onChange={(e) => setMode(e.target.value)}
                value={mode}
                aria-label="Interview mode"
                className="w-full py-3 px-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition cursor-pointer"
              >
                <option value="" disabled hidden>
                  Select Mode
                </option>
                <option value="Technical">Technical Interview</option>
                <option value="HR">HR Interview</option>
              </select>

              <AnimatePresence mode="wait">
                {analysisDone ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="bg-gray-50 border border-gray-200 rounded-xl p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="flex items-center gap-2 font-semibold text-gray-800 text-sm sm:text-base">
                        <FaCheckCircle className="text-green-600" />
                        Resume Analysis Result
                      </h3>
                      <button
                        type="button"
                        onClick={resetResume}
                        className="text-xs sm:text-sm font-medium text-gray-500 hover:text-green-700 transition"
                      >
                        Change resume
                      </button>
                    </div>
                    {projects.length > 0 && (
                      <div>
                        <p className="font-medium text-gray-700 mb-1 text-sm sm:text-base">
                          Projects:
                        </p>
                        <ul className="text-gray-600 list-disc list-inside space-y-1 text-sm sm:text-base">
                          {projects.map((p, i) => (
                            <li key={i}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {skills.length > 0 && (
                      <div>
                        <p className="font-medium text-gray-700 mb-1 text-sm sm:text-base">
                          Skills:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {skills.map((s, i) => (
                            <span
                              key={i}
                              className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs sm:text-sm"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="dropzone"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <motion.div
                      role="button"
                      tabIndex={0}
                      aria-label="Upload resume PDF"
                      whileHover={{ scale: 1.02 }}
                      onClick={() => document.getElementById("resumeUpload").click()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          document.getElementById("resumeUpload").click();
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        handleFileSelect(e.dataTransfer.files?.[0]);
                      }}
                      className={`border-2 border-dashed rounded-2xl p-5 sm:p-8 text-center cursor-pointer transition ${
                        isDragging
                          ? "border-green-500 bg-green-50"
                          : "border-gray-300 hover:border-green-500 hover:bg-green-50"
                      }`}
                    >
                      <FaFileUpload className="text-3xl sm:text-4xl mx-auto text-green-600 mb-3" />
                      <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        id="resumeUpload"
                        onChange={(e) => handleFileSelect(e.target.files?.[0])}
                      />

                      <p className="text-gray-600 font-medium text-sm sm:text-base truncate max-w-[260px] mx-auto">
                        {resumeFile
                          ? resumeFile.name
                          : "Click or drag to upload resume (optional)"}
                      </p>

                      {resumeFile && (
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          disabled={analyzing}
                          className="mt-4 inline-flex items-center gap-2 bg-gray-900 text-white px-5 py-2 rounded-lg text-sm sm:text-base hover:bg-gray-800 transition disabled:opacity-60"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUploadResume();
                          }}
                        >
                          {analyzing && <FaSpinner className="animate-spin" size={14} />}
                          {analyzing ? "Analyzing..." : "Analyze Resume"}
                        </motion.button>
                      )}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="button"
                onClick={handleStart}
                disabled={!role || !experience || loading}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white py-3 rounded-full text-base sm:text-lg font-semibold transition duration-300 shadow-md shadow-green-600/20 disabled:opacity-60 disabled:shadow-none"
              >
                {loading && <FaSpinner className="animate-spin" size={18} />}
                {loading ? "Starting interview..." : "Start Interview"}
              </motion.button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default Step1Setup;