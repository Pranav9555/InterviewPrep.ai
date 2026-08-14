import { signInWithPopup } from "firebase/auth";
import { toast } from "sonner";
import { FcGoogle } from "react-icons/fc";
import { motion } from "motion/react";
import { useState } from "react";
import sparkles from "../assets/AI.svg";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { auth, provider } from "../utils/firebase";
import summaryApi from "../common";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { BsArrowLeft } from "react-icons/bs";
function Auth({ isModal = false }) {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleGoogleAuth = async () => {
    setIsLoading(true);

    try {
      const response = await signInWithPopup(auth, provider);
      const user = response.user;

      const result = await axios.post(
        summaryApi.auth.url,
        {
          name: user.displayName,
          email: user.email,
        },
        {
          withCredentials: true,
        },
      );

      dispatch(setUserData(result.data));

      navigate("/dashboard");
      toast.success("SuccessFully Login ");
    } catch (error) {
      console.error("ERROR MESSAGE:", error.message);
      toast.error("Failed to Login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`relative w-full ${
        isModal
          ? "py-4"
          : "min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6 py-20"
      }`}
    >
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={` w-full ${
          isModal ? "max-w-md p-8 rounded-3xl" : "max-w-lg p-12 rounded-[32px]"
        } bg-white border border-gray-200 shadow-2xl`}
      >
        <button className="group absolute top-6 left-20 inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition-all duration-200 hover:border-gray-400 hover:bg-gray-100 hover:text-gray-900 hover:shadow-md active:scale-95 cursor-pointer"
        onClick={() => navigate("/")}
        >
          <BsArrowLeft className="text-base transition-transform duration-200 group-hover:-translate-x-1" />
          <span>Back</span>
        </button>

        <div className="flex items-center justify-center mb-6">
          <img
            src="/InterviewPrep_logo.png"
            alt="interviewPrep.ai logo"
            loading="lazy"
          />
        </div>

        <h1 className="text-2xl md:text-2xl font-semibold text-center leading-snug mb-4">
          Continue with
          <span className="bg-gray-800 text-green-500 px-4 py-1 rounded-full inline-flex items-center gap-2 mt-1 font-[Plus_Jakarta_Sans]">
            <img src={sparkles} alt="" aria-hidden="true" className="w-10 h-10" />
            AI Smart Interview
          </span>
        </h1>

        <p className="text-gray-500 text-center text-sm leading-relaxed md:text-base mb-6">
          Sign in to start AI-powered mock interviews, track your progress, and
          unlock detailed performance insights.
        </p>

        <motion.button
          type="button"
          onClick={handleGoogleAuth}
          disabled={isLoading}
          aria-label="Continue with Google"
          className="flex items-center justify-center gap-3 bg-black text-white w-full rounded-full font-semibold shadow-md py-3 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-offset-2 focus-visible:outline-black cursor-pointer"
          whileHover={{ scale: isLoading ? 1 : 1.03, opacity: 0.9 }}
          whileTap={{ scale: isLoading ? 1 : 0.98 }}
        >
          <FcGoogle size={20} />
          {isLoading ? "Signing in..." : "Continue with Google"}
        </motion.button>
      </motion.div>
    </div>
  );
}

export default Auth;
