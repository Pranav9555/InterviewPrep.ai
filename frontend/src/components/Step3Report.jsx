import { useState } from "react";
import autoTable from "jspdf-autotable";
import jsPDF from "jspdf";
import { motion } from "motion/react";
import { toast } from "sonner";
import { FaFileDownload } from "react-icons/fa";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

function Step3Report({ report }) {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);

  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Report Loading...</p>
      </div>
    );
  }

  const {
    finalScore = 0,
    confidence = 0,
    communication = 0,
    correctness = 0,
    questionWiseScore = [],
  } = report;

  const questionScoreData = questionWiseScore.map((score, index) => ({
    name: `Q${index + 1}`,
    score: score.score || 0,
  }));

  const skills = [
    { label: "Confidence", value: confidence },
    { label: "Communication", value: communication },
    { label: "Correctness", value: correctness },
  ];

  let performanceText = "";
  let shortTagLine = "";

  if (finalScore >= 8) {
    performanceText = "Ready for job opportunities.";
    shortTagLine = "Excellent clarity and structured responses.";
  } else if (finalScore >= 5) {
    performanceText = "Needs minor improvement before interviews.";
    shortTagLine = "Good foundation, refine articulation.";
  } else {
    performanceText = "Significant improvement required.";
    shortTagLine = "Work on clarity and confidence.";
  }

  const score = finalScore;
  const percentage = (score / 10) * 100;

  const getImageData = (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";

      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        resolve({
          dataUrl: canvas.toDataURL("image/png"),
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      };

      img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
      img.src = url;
    });
  };

  const downloadPDF = async () => {
    setIsGenerating(true);
    try {
      const doc = new jsPDF("p", "mm", "a4");
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;

      let logo = null;
      try {
        logo = await getImageData("/InterviewPrep_logo.png");
      } catch (logoErr) {
        console.log("Logo failed to load, continuing without it:", logoErr);
      }

      const headerY = 10;
      const logoHeight = 14;
      let textStartX = margin;

      if (logo) {
        const logoWidth = (logo.width / logo.height) * logoHeight;
        doc.addImage(logo.dataUrl, "PNG", margin, headerY, logoWidth, logoHeight);
        textStartX = margin + logoWidth + 6;
      }


      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(156, 163, 175);
      doc.text(
        `Generated on ${new Date().toLocaleDateString()}`,
        pageWidth - margin,
        headerY + logoHeight / 2 + 3,
        { align: "right" }
      );

      // Main title
      let currentY = headerY + logoHeight + 14;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(34, 197, 94);
      doc.text("AI Interview Performance Report", pageWidth / 2, currentY, {
        align: "center",
      });
      currentY += 6;

      // two-tone accent bar (green/blue), matching the app's brand gradient
      const barHeight = 1.4;
      doc.setFillColor(34, 197, 94);
      doc.rect(margin, currentY, contentWidth / 2, barHeight, "F");
      doc.setFillColor(37, 99, 235);
      doc.rect(margin + contentWidth / 2, currentY, contentWidth / 2, barHeight, "F");

      currentY += 14;

      // stat chips: Final Score highlighted, the three sub-scores as neutral cards
      const chipGap = 6;
      const chipWidth = (contentWidth - chipGap * 3) / 4;
      const chipHeight = 26;
      const chips = [
        { label: "Final Score", value: `${finalScore}/10`, highlight: true },
        { label: "Confidence", value: `${confidence}/10` },
        { label: "Communication", value: `${communication}/10` },
        { label: "Correctness", value: `${correctness}/10` },
      ];

      chips.forEach((chip, i) => {
        const x = margin + i * (chipWidth + chipGap);

        if (chip.highlight) {
          doc.setFillColor(34, 197, 94);
          doc.roundedRect(x, currentY, chipWidth, chipHeight, 3, 3, "F");
          doc.setTextColor(220, 252, 231);
        } else {
          doc.setFillColor(249, 250, 251);
          doc.setDrawColor(229, 231, 235);
          doc.roundedRect(x, currentY, chipWidth, chipHeight, 3, 3, "FD");
          doc.setTextColor(107, 114, 128);
        }

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(chip.label, x + chipWidth / 2, currentY + 9, { align: "center" });

        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(chip.highlight ? 255 : 31, chip.highlight ? 255 : 41, chip.highlight ? 255 : 55);
        doc.text(chip.value, x + chipWidth / 2, currentY + 19, { align: "center" });
      });

      currentY += chipHeight + 12;
      doc.setTextColor(31, 41, 55);

      // Advice
      let advice = "";
      if (finalScore >= 8) {
        advice =
          "Excellent performance. Maintain confidence and structure. Continue refining clarity and supporting answers with strong real-world examples.";
      } else if (finalScore >= 5) {
        advice =
          "Good foundation shown. Improve clarity and structure. Practice delivering concise, confident answers with stronger supporting examples.";
      } else {
        advice =
          "Significant improvement required. Focus on structured thinking, clarity and confident delivery. Practice answering aloud regularly.";
      }

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(220);
      doc.roundedRect(margin, currentY, contentWidth, 35, 4, 4);
      // thin brand-colored accent on the advice card's left edge
      doc.setFillColor(34, 197, 94);
      doc.rect(margin, currentY, 1.4, 35, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Professional Advice", margin + 10, currentY + 10);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);

      const splitAdvice = doc.splitTextToSize(advice, contentWidth - 20);
      doc.text(splitAdvice, margin + 10, currentY + 20);

      currentY += 50;

      // question table
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin, bottom: 20 },
        head: [["#", "Question", "Score", "Feedback"]],
        body: questionWiseScore.map((q, i) => [
          `${i + 1}`,
          q.question,
          `${q.score}/10`,
          q.feedback,
        ]),
        styles: {
          fontSize: 9,
          cellPadding: 5,
          valign: "top",
        },
        headStyles: {
          fillColor: [31, 41, 55],
          textColor: 255,
          halign: "center",
        },
        columnStyles: {
          0: { cellWidth: 10, halign: "center" }, // index
          1: { cellWidth: 55 }, // question
          2: { cellWidth: 20, halign: "center" }, // score
          3: { cellWidth: "auto" }, // feedback
        },
        alternateRowStyles: {
          fillColor: [249, 250, 251],
        },
      });

      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        const pageHeight = doc.internal.pageSize.getHeight();
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(156, 163, 175);
        doc.text(
          `Generated by InterviewPrep.AI • ${new Date().toLocaleDateString()}`,
          margin,
          pageHeight - 10
        );
        doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 10, {
          align: "right",
        });
      }

      const dateStamp = new Date().toISOString().slice(0, 10);
      doc.save(`AI_Interview_Report_${dateStamp}.pdf`);
      toast.success("Report downloaded.");
    } catch (error) {
      console.log("Failed to generate PDF:", error);
      toast.error("Couldn't generate the PDF. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-green-50 sm:px-6 lg:px-10 py-18">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="w-full flex items-start gap-4 flex-wrap md:mb-10">
          <button
            type="button"
            onClick={() => navigate("/history")}
            aria-label="Back to interview history"
            className="mt-1 p-3 bg-white rounded-full shadow hover:shadow-md transition"
          >
            <FaArrowLeft className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Interview Analytics Dashboard
            </h1>
            <p className="text-gray-500 mt-2">AI-powered performance insights</p>
          </div>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={downloadPDF}
          disabled={isGenerating}
          className="bg-red-600 hover:bg-red-700 text-white px-3 py-3 rounded-xl shadow-md transition-all duration-300 font-semibold text-sm sm:text-base text-nowrap flex justify-center items-center gap-2 cursor-pointer"
        >
          <FaFileDownload size={20} />
          {isGenerating ? "Generating..." : "Download PDF"}
        </motion.button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white p-6 sm:p-8 text-center rounded-2xl sm:rounded-3xl shadow-lg"
          >
            <h3 className="text-gray-500 mb-4 sm:mb-6 text-sm sm:text-base">
              Overall Performance
            </h3>

            <div className="relative w-20 h-20 sm:w-25 sm:h-25 mx-auto">
              <CircularProgressbar
                value={percentage}
                text={`${score} / 10`}
                styles={buildStyles({
                  textSize: "18px",
                  pathColor: "#16a34a",
                  textColor: "#1f2937",
                  trailColor: "#e5e7eb",
                })}
              />
            </div>

            <p className="text-gray-400 mt-3 text-xs sm:text-sm">Out of 10</p>

            <div className="mt-4">
              <p className="font-semibold text-gray-800 text-sm sm:text-base">
                {performanceText}
              </p>
              <p className="font-semibold text-gray-500 text-xs sm:text-sm mt-1">
                {shortTagLine}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-6">
              Skill Evaluation
            </h3>
            <div className="space-y-5">
              {skills.map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between mb-2 text-sm sm:text-base">
                    <span>{s.label}</span>
                    <span className="font-semibold text-green-600">
                      {s.value}
                    </span>
                  </div>
                  <div className="bg-gray-200 h-2 sm:h-3 rounded-full">
                    <div
                      className="bg-green-500 h-full rounded-full"
                      style={{ width: `${s.value * 10}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* chart block */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-4 sm:mb-6">
              Performance Trend
            </h3>

            <div className="h-64 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={questionScoreData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#22c55e"
                    fill="#bbf7d0"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-6">
              Question Breakdown
            </h3>

            <div className="space-y-6">
              {questionWiseScore.map((q, i) => (
                <div
                  key={i}
                  className="bg-gray-50 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200"
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-4">
                    <div>
                      <p className="text-xs text-gray-400">Question {i + 1}</p>
                      <p className="font-semibold text-gray-800 text-sm sm:text-base leading-relaxed">
                        {q.question || "Question not available"}
                      </p>
                    </div>

                    <div className="bg-green-100 text-green-600 px-3 py-1 rounded-full font-bold text-xs sm:text-sm w-fit">
                      {q.score ?? 0}/10
                    </div>
                  </div>

                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                    <p className="text-xs text-green-600 font-semibold mb-1">
                      AI Feedback
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {q.feedback && q.feedback.trim() !== ""
                        ? q.feedback
                        : "No feedback available for this question."}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Step3Report;