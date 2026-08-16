import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaUserAstronaut } from "react-icons/fa";
import { IoPersonCircleOutline } from "react-icons/io5";
import { HiOutlineLogout } from "react-icons/hi";
import CoinLogo from "../assets/coin.png";
import { motion, AnimatePresence } from "motion/react";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useRef, useState } from "react";
import AuthModel from "./AuthModel";
import summaryApi from "../common";
import { setUserData } from "../redux/userSlice";

function DashboardNavbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const dropdownRef = useRef();
  const dropDownRef2 = useRef();
  const { userData } = useSelector((state) => state.user);

  const [showCreditPopup, setShowCreditPopup] = useState(false);
  const [showUserPopup, setShowUserPopup] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [logoutModal, setLogoutModal] = useState(false);

  const closeAllPopups = () => {
    setShowCreditPopup(false);
    setShowUserPopup(false);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError("");
    try {
      await axios.get(summaryApi.logout.url, { withCredentials: true });
      dispatch(setUserData(null));
      setLogoutModal(false);
      closeAllPopups();
      navigate("/");
    } catch (error) {
      console.log(error);
      setLogoutError("Couldn't log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  // Close popups on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowCreditPopup(false);
      }
      if (dropDownRef2.current && !dropDownRef2.current.contains(e.target)) {
        setShowUserPopup(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close popups (and the logout modal) on Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        closeAllPopups();
        setLogoutModal(false);
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const userInitial = userData?.user?.name?.charAt(0)?.toUpperCase();

  return (
    <nav className="flex justify-center px-4 pt-3 sm:pt-4">
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5 }}
        className="bg-white w-full max-w-6xl rounded-[24px] shadow-sm border border-gray-200 px-4 sm:px-6 md:px-8 py-3 sm:py-4 flex justify-between items-center relative"
      >
        <img
          src="./InterviewPrep_logo.png"
          loading="lazy"
          alt="interviewPrep.ai logo"
          className="cursor-pointer h-7 sm:h-9 w-auto shrink-0"
        />

        <div className="flex items-center gap-2 sm:gap-4 md:gap-6 relative">
          {/* Credits */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-label="View credits"
              className="flex items-center gap-1.5 sm:gap-2 bg-gray-100 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm hover:bg-gray-200 transition cursor-pointer font-semibold"
              onClick={() => {
                if (!userData) {
                  setShowAuth(true);
                  return;
                }
                setShowUserPopup(false);
                setShowCreditPopup(!showCreditPopup);
              }}
            >
              <img src={CoinLogo} alt="" loading="lazy" className="w-5 h-5 sm:w-7 sm:h-7" />
              {userData?.user?.credits || 0}
            </button>

            <AnimatePresence>
              {showCreditPopup && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-3 w-[85vw] max-w-64 bg-white rounded-xl border border-gray-200 p-5 z-50 shadow-lg"
                >
                  <p className="text-sm text-gray-600 mb-4">
                    Need more credits to continue Interviews?
                  </p>
                  <motion.button
                    type="button"
                    className="w-full bg-black text-white py-2 rounded-lg text-sm transition cursor-pointer"
                    onClick={() => navigate("/pricing")}
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    Buy more Credits
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User menu */}
          <div className="relative" ref={dropDownRef2}>
            <button
              type="button"
              aria-label="Open account menu"
              className="cursor-pointer w-9 h-9 bg-gradient-to-br from-green-600 to-blue-600 text-white rounded-full flex items-center justify-center font-semibold shrink-0"
              onClick={() => {
                if (!userData) {
                  setShowAuth(true);
                  return;
                }
                setShowCreditPopup(false);
                setShowUserPopup(!showUserPopup);
              }}
            >
              {userInitial || <FaUserAstronaut size={16} />}
            </button>

            <AnimatePresence>
              {showUserPopup && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-12 w-[70vw] max-w-48 bg-white shadow-xl border border-gray-200 rounded-xl p-4 z-50"
                >
                  <div className="flex items-center gap-1 mb-1">
                    <IoPersonCircleOutline size={22} className="text-gray-500 shrink-0" />
                    <p className="font-medium truncate">{userData?.user?.name}</p>
                  </div>
                  <button
                    type="button"
                    className="w-full text-left text-gray-600 text-sm py-2 hover:text-black transition font-medium"
                    onClick={() => {
                      setShowUserPopup(false);
                      navigate("/history");
                    }}
                  >
                    Interview History
                  </button>
                  <button
                    type="button"
                    className="w-full text-sm text-left py-2 flex items-center gap-2 text-red-500 hover:text-red-600 transition cursor-pointer"
                    onClick={() => {
                      setShowUserPopup(false);
                      setLogoutModal(true);
                    }}
                  >
                    <HiOutlineLogout size={18} />
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <AnimatePresence>
          {logoutModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !loggingOut && setLogoutModal(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: -20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: -20 }}
                transition={{ duration: 0.25 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl bg-white p-5 sm:p-6 shadow-2xl"
              >
                {/* Warning Icon */}
                <div className="flex justify-center">
                  <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-red-100">
                    <span className="text-2xl sm:text-3xl">⚠️</span>
                  </div>
                </div>

                <h2 className="mt-4 sm:mt-5 text-center text-xl sm:text-2xl font-semibold text-gray-900">
                  Logout?
                </h2>
                <p className="mt-2 text-center text-sm sm:text-base text-gray-500">
                  Are you sure you want to log out of your account?
                </p>

                {logoutError && (
                  <p className="mt-3 text-center text-sm text-red-500">{logoutError}</p>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setLogoutModal(false)}
                    disabled={loggingOut}
                    className="flex-1 rounded-lg border border-gray-300 py-2.5 text-sm sm:text-base font-medium transition hover:bg-gray-100 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm sm:text-base font-medium text-white transition hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                  >
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
      </motion.div>
    </nav>
  );
}

export default DashboardNavbar;