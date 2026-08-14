import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import maleVideo from "../assets/videos/male-ai.mp4";
import femaleVideo from "../assets/videos/female-ai.mp4";
import Timer from "./Timer";
import { FaMicrophone, FaMicrophoneSlash, FaCheckCircle, FaSpinner } from "react-icons/fa";
import { BsArrowRight } from "react-icons/bs";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import summaryApi from "../common";

function Step2Interview({ interviewData, onFinish }) {
  const { interviewId, userName, questions } = interviewData;
  const [isIntroPhase, setIsIntroPhase] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [speechSupported, setSpeechSupported] = useState(true);

  const recognitionRef = useRef(null);

  const [isAIPlaying, setIsAIPlaying] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [timeLeft, setTimeLeft] = useState(questions?.[0]?.timeLimit || 60);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [voiceGender, setVoiceGender] = useState("female");
  const [subtitle, setSubtitle] = useState("");

  const videoRef = useRef(null);

  const isMicOnRef = useRef(isMicOn);
  const isAIPlayingRef = useRef(isAIPlaying);
  const shouldListenRef = useRef(false);

  const isTransitioningRef = useRef(false);
  const submittedForIndexRef = useRef(-1);
  const speakTokenRef = useRef(0);

  const answerRef = useRef("");

  const currentQuestions = questions?.[currentIndex];
  const isLastQuestion = currentIndex === (questions?.length || 0) - 1;

  useEffect(() => {
    isMicOnRef.current = isMicOn;
  }, [isMicOn]);

  useEffect(() => {
    isAIPlayingRef.current = isAIPlaying;
  }, [isAIPlaying]);

  useEffect(() => {
    answerRef.current = answer;
  }, [answer]);

  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;
      //try know female voices
      const femaleVoice = voices.find(
        (v) =>
          v.name.toLowerCase().includes("zira") ||
          v.name.toLowerCase().includes("samantha") ||
          v.name.toLowerCase().includes("female"),
      );
      if (femaleVoice) {
        setSelectedVoice(femaleVoice);
        setVoiceGender("female");
        return;
      }
      const maleVoices = voices.find(
        (v) =>
          v.name.toLowerCase().includes("mark") ||
          v.name.toLowerCase().includes("david") ||
          v.name.toLowerCase().includes("male"),
      );
      if (maleVoices) {
        setSelectedVoice(maleVoices);
        setVoiceGender("male");
        return;
      }

      setSelectedVoice(voices[0]);
      setVoiceGender("female");
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const videoSource = voiceGender === "female" ? femaleVideo : maleVideo;

  // SPEAK FUNCTION
  const SpeakText = (text) => {
    return new Promise((resolve) => {
      if (!window.speechSynthesis || !selectedVoice) {
        resolve();
        return;
      }

      speakTokenRef.current += 1;
      const myToken = speakTokenRef.current;

      window.speechSynthesis.cancel();

      //add natural pauses after comma and periods.
      const humanText = text.replace(/,/g, ", ... ").replace(/\./g, ". ... ");

      const utterance = new SpeechSynthesisUtterance(humanText);
      utterance.voice = selectedVoice;

      //human like pacing
      utterance.rate = 0.92;
      utterance.pitch = 1.05;
      utterance.volume = 1;

      utterance.onstart = () => {
        if (speakTokenRef.current !== myToken) return; // superseded before it even started
        setIsAIPlaying(true);
        stopMic();
        videoRef.current?.play();
      };

      utterance.onend = () => {
        if (speakTokenRef.current !== myToken) {
          resolve();
          return;
        }

        videoRef.current?.pause();

        if (videoRef.current) {
          videoRef.current.currentTime = 0;
        }

        setIsAIPlaying(false);

        if (isMicOnRef.current) {
          startMic();
        }

        setTimeout(() => {
          if (speakTokenRef.current !== myToken) {
            resolve();
            return;
          }
          setSubtitle("");
          resolve();
        }, 3000);
      };

      setSubtitle(text);
      window.speechSynthesis.speak(utterance);
    });
  };

  useEffect(() => {
    if (!selectedVoice) {
      return;
    }
    if (!questions || questions.length === 0) {
      return; // questions haven't arrived yet — nothing to run intro for
    }
    const runIntro = async () => {
      if (isIntroPhase) {
        await SpeakText(
          `HI ${userName}, It's great to meet you today. I hope you are feeling confident and ready`,
        );
        await SpeakText(
          "I'll ask you a few questions. Just answer naturally, and take your time. Let's begin",
        );

        setIsIntroPhase(false);
      } else if (currentQuestions) {
        await new Promise((resolve) => setTimeout(resolve, 800));

        //if last question hard level
        if (currentIndex === questions.length - 1) {
          await SpeakText("Alright, this one might be more challenging.");
        }
        await SpeakText(currentQuestions.question);

        isTransitioningRef.current = false;

        if (isMicOnRef.current) {
          startMic();
        }
      }
    };

    runIntro();
  }, [selectedVoice, isIntroPhase, currentIndex]);

  useEffect(() => {
    if (isIntroPhase) return;
    if (!currentQuestions) return;
    if (isSubmitting) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isIntroPhase, currentIndex, isSubmitting]);

  useEffect(() => {
    if (!isIntroPhase && currentQuestions) {
      setTimeLeft(currentQuestions.timeLimit || 60);
    }
    submittedForIndexRef.current = -1;
  }, [currentIndex]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("SpeechRecognition API not supported in this browser");
      setSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        setAnswer((prev) => (prev + " " + finalTranscript).trim());
      }
    };

    recognition.onstart = () => {
      console.log("🎤 Mic Started");
    };

    recognition.onend = () => {
      console.log("🎤 Mic Ended");
      if (shouldListenRef.current && isMicOnRef.current && !isAIPlayingRef.current) {
        setTimeout(() => {
          if (shouldListenRef.current && isMicOnRef.current && !isAIPlayingRef.current) {
            try {
              recognition.start();
            } catch (err) {
              // ignore InvalidStateError from rapid restart attempts
            }
          }
        }, 250);
      }
    };

    recognition.onerror = (event) => {
      console.log("Speech Error:", event.error);

      // permission denied — turn mic UI off so user knows
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        shouldListenRef.current = false;
        setIsMicOn(false);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.onend = null; // prevent restart attempts during unmount
      recognition.onerror = null;
      try {
        recognition.stop();
        recognition.abort();
      } catch (err) {
        // ignore
      }
    };
  }, []);

  const startMic = () => {
    if (!recognitionRef.current || isAIPlayingRef.current) return;

    shouldListenRef.current = true;

    try {
      console.log("Starting Mic...");
      recognitionRef.current.start();
    } catch (err) {
      console.error("Mic start failed:", err);
    }
  };

  const stopMic = () => {
    shouldListenRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        // ignore
      }
    }
  };

  const toggleMic = () => {
    if (isMicOn) {
      stopMic();
    } else {
      startMic();
    }
    setIsMicOn(!isMicOn);
  };

  const submitAnswer = async () => {
    if (isSubmitting) return;
    if (isTransitioningRef.current) return; // mid-handoff to next question, ignore
    if (submittedForIndexRef.current === currentIndex) return; // already submitted this question
    submittedForIndexRef.current = currentIndex;

    stopMic();
    setIsSubmitting(true);

    const answerToSubmit = answerRef.current;

    if (!answerToSubmit.trim()) {
      console.warn("Submitting with an empty answer");
    }

    try {
      const result = await axios.post(
        summaryApi.submitAnswer.url,
        {
          interviewId,
          questionIndex: currentIndex,
          answer: answerToSubmit,
          timeTaken: currentQuestions.timeLimit - timeLeft,
        },
        { withCredentials: true },
      );

      setFeedback(result.data.feedback);
      setIsSubmitting(false);
      SpeakText(result.data.feedback);
    } catch (error) {
      console.log("Error submitting answer:", error);
      setIsSubmitting(false);
    }
  };

  const handleNext = async () => {
    isTransitioningRef.current = true;

    setAnswer("");
    setFeedback("");

    // Last question — this click ends the interview, not advances it.
    // isFinishing is local state (not derived from the questions prop), so
    // it stays accurate even if the parent clears/replaces interviewData
    // mid-transition while handling onFinish.
    if (currentIndex + 1 >= (questions?.length || 0)) {
      setIsFinishing(true);
      await SpeakText("That's a wrap. Let me put together your results.");
      finishInterview();
      return;
    }

    await SpeakText("Alright, let's move to the next question.");
    setCurrentIndex(currentIndex + 1);
    setTimeout(() => {
      if (isMicOnRef.current) startMic();
    }, 500);
  };

  const finishInterview = async () => {
    stopMic();
    setIsMicOn(false);
    try {
      const result = await axios.post(
        summaryApi.interviewFinish.url,
        { interviewId },
        { withCredentials: true },
      );

      onFinish(result.data);
    } catch (error) {
      console.log("Error finishing interview:", error);
      toast.error("Couldn't finalize your results. Please try again.");
      setIsFinishing(false);
    }
  };

  useEffect(() => {
    if (isIntroPhase) return;
    if (!currentQuestions) return;
    if (isTransitioningRef.current) return;
    if (submittedForIndexRef.current === currentIndex) return;
    if (timeLeft === 0 && !isSubmitting && !feedback) {
      submitAnswer();
    }
  }, [timeLeft, isIntroPhase, currentQuestions, isSubmitting, feedback, currentIndex]);

  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
        recognitionRef.current.abort();
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  if (isFinishing) {
    return (
      <div className="min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200 p-10 text-center max-w-md"
        >
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
            <FaSpinner className="animate-spin text-emerald-600" size={24} />
          </div>
          <p className="text-gray-800 font-semibold text-lg">
            Wrapping up your interview...
          </p>
          <p className="text-gray-400 text-sm mt-2">
            We're scoring your answers and putting together your performance
            report.
          </p>
        </motion.div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 text-center max-w-md">
          <p className="text-gray-700 font-medium">
            Loading interview questions...
          </p>
          <p className="text-gray-400 text-sm mt-2">
            If this doesn't load, please go back and try generating the
            interview again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-7xl min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden">
        {/* video section */}
        <div className="w-full lg:w-[35%] bg-white flex flex-col items-center p-6 space-y-6 border-r border-gray-200">
          <div className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-xl">
            <video
              src={videoSource}
              key={videoSource}
              ref={videoRef}
              muted
              playsInline
              preload="auto"
              className="w-full h-auto object-cover"
            />
            <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              <span className="text-[10px] font-medium uppercase tracking-wider text-white">
                Live Interview
              </span>
            </div>
          </div>

          {/* subtitle */}
          {subtitle && (
            <div className="w-full max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-xl">
              <p className="text-gray-700 text-sm sm:text-base font-medium text-center leading-relaxed">
                {subtitle}
              </p>
            </div>
          )}

          {/* timer area */}
          <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-5">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Interview Status</span>
              {isAIPlaying ? (
                <span className="text-sm font-semibold text-emerald-600">AI Speaking</span>
              ) : isMicOn ? (
                <span className="text-sm font-semibold text-teal-600">Listening</span>
              ) : null}
            </div>

            <div className="h-px bg-gray-200"></div>
            <div className="flex justify-center">
              <Timer
                timeLeft={timeLeft}
                TotalTime={currentQuestions?.timeLimit || 60}
              />
            </div>
            <div className="h-px bg-gray-200"></div>

            <div className="grid grid-cols-2 gap-6 text-center">
              <div>
                <span className="text-2xl font-bold text-emerald-600">
                  {currentIndex + 1}
                </span>
                <span className="text-xs text-gray-400">Current Question</span>
              </div>
              <div>
                <span className="text-2xl font-bold text-emerald-600">
                  {questions.length}
                </span>
                <span className="text-xs text-gray-400">Total Questions</span>
              </div>
            </div>
          </div>
        </div>

        {/* text section */}
        <div className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 relative">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl sm:text-2xl font-bold text-emerald-600">
              AI Smart Interview
            </h2>
            <span className="text-xs font-medium text-gray-400">
              {currentIndex + 1} / {questions.length}
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-gray-100 mb-6 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
              animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <AnimatePresence mode="wait">
            {!isIntroPhase && (
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="relative mb-6 bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm"
              >
                <p className="text-xs sm:text-sm text-gray-400 mb-2">
                  Question {currentIndex + 1} of {questions.length}
                </p>
                <div className="text-base sm:text-lg font-semibold text-gray-800 leading-relaxed">
                  {currentQuestions?.question}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!speechSupported && (
            <p className="text-red-500 text-xs mb-3">
              Voice input isn't supported in this browser. Please type your
              answer, or switch to Chrome/Edge for voice support.
            </p>
          )}

          <div className="relative flex-1 flex flex-col">
            <textarea
              onChange={(e) => setAnswer(e.target.value)}
              value={answer}
              placeholder="Enter your answer here"
              className="flex-1 min-h-[140px] bg-gray-100 p-4 sm:p-6 rounded-2xl resize-none outline-none border border-gray-200 focus:ring-2 focus:ring-emerald-500 transition text-gray-800"
            />
            <span className="absolute bottom-3 right-4 text-xs text-gray-400">
              {answer.length} characters
            </span>
          </div>

          {!feedback ? (
            <div className="flex items-center gap-4 mt-6">
              <motion.button
                type="button"
                onClick={toggleMic}
                whileTap={{ scale: 0.9 }}
                disabled={!speechSupported}
                aria-label={isMicOn ? "Mute microphone" : "Unmute microphone"}
                className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full bg-black text-white shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isMicOn ? (
                  <FaMicrophone size={20} />
                ) : (
                  <FaMicrophoneSlash size={20} />
                )}
              </motion.button>

              <motion.button
                type="button"
                onClick={submitAnswer}
                disabled={isSubmitting}
                whileTap={{ scale: 0.95 }}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 sm:py-4 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold disabled:bg-none disabled:bg-gray-400 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? "Submitting..." : "Submit Answer"}
              </motion.button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 bg-emerald-50 border border-emerald-200 p-5 rounded-2xl shadow-sm"
            >
              <p className="text-emerald-700 font-medium mb-4">{feedback}</p>
              <button
                type="button"
                onClick={handleNext}
                disabled={isFinishing}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 rounded-xl shadow-md hover:opacity-90 transition flex items-center justify-center gap-1 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLastQuestion ? (
                  <>
                    {isFinishing ? "Finishing..." : "Finish Interview"}
                    {isFinishing ? (
                      <FaSpinner className="animate-spin" size={16} />
                    ) : (
                      <FaCheckCircle size={16} />
                    )}
                  </>
                ) : (
                  <>
                    Next Question <BsArrowRight size={18} />
                  </>
                )}
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Step2Interview;