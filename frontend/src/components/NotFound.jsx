import { MdKeyboardBackspace } from "react-icons/md";
import { IoIosHome } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";

function NotFound() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: reduced ? 0 : 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center max-w-md"
      >
        <span className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">
          Error 404
        </span>

        <img
          src="./404.gif"
          alt="Page not found illustration"
          className="w-56 sm:w-72 mx-auto"
        />

        <p className="text-xl sm:text-2xl text-gray-600 mt-4">
          Sorry, the page you're looking for doesn't exist.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mt-6">
          <motion.button
            type="button"
            onClick={() => navigate(-1)}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="flex items-center gap-2 bg-white border border-gray-200 px-5 py-3 rounded-2xl text-base font-medium text-gray-700 shadow-sm hover:border-green-300 hover:text-green-700 transition"
          >
            <MdKeyboardBackspace size={20} />
            Go Back
          </motion.button>

          <motion.button
            type="button"
            onClick={() => navigate("/")}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 px-5 py-3 rounded-2xl text-base font-medium text-white shadow-md shadow-green-600/20 transition"
          >
            <IoIosHome size={20} />
            Home
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

export default NotFound;