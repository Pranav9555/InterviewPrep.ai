import fs from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import User from "../models/user.model.js";
import { AskAi } from "../services/openRouter.service.js";
import Interview from "../models/Interview.model.js";

// this function helps to clean the json format of ai reponse
function safeJsonParse(raw) {
  if (!raw || typeof raw != "string") {
    throw new Error("Empty AI reponse , cannot parse json");
  }
  let cleaned = raw.trim();

  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  return JSON.parse(cleaned);
}

async function safeUnlink(filepath) {
  try {
    if (filepath && fs.existsSync(filepath)) {
      await fs.promises.unlink(filepath);
    }
  } catch (err) {
    console.log("Failed to delete temp file:", err.message);
  }
}

export const AnalyzeResume = async (req, res) => {
  let filepath;
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Resume Required" });
    }
    filepath = req.file.path;
    const fileBuffer = await fs.promises.readFile(filepath);
    const uint8Array = new Uint8Array(fileBuffer);

    const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

    let resumeText = "";

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);

      const content = await page.getTextContent();

      const pageText = content.items.map((item) => item.str).join(" ");

      resumeText += pageText + "\n";
    }

    resumeText = resumeText.replace(/\s+/g, " ").trim();

    if (!resumeText) {
      await safeUnlink(filepath);
      return res.status(400).json({
        success: false,
        message:
          "Could not extract any text from this PDF. Please upload a text-based resume, not a scanned image.",
      });
    }

    const message = [
      {
        role: "system",
        content: `
        Extract structured data from resume.
Return ONLY valid JSON, no markdown formatting, no code fences, no explanation. Return strictly JSON:
{
  "role":"string",
  "experience":"string",
  "projects":["project1","project2"],
  "skills":["skill1","skill2"]
}`,
      },
      {
        role: "user",
        content: resumeText,
      },
    ];

    const aiResponse = await AskAi(message);

    let parsed;
    try {
      parsed = safeJsonParse(aiResponse);
    } catch (parseErr) {
      console.log("Failed to parse AI resume response:", aiResponse);
      await safeUnlink(filepath);
      return res.status(502).json({
        success: false,
        message: "AI returned an unreadable response. Please try again.",
      });
    }

    await safeUnlink(filepath);

    return res.json({
      role: parsed.role,
      experience: parsed.experience,
      projects: parsed.projects,
      skills: parsed.skills,
      resumeText,
    });
  } catch (error) {
    await safeUnlink(filepath);

    return res.status(500).json({
      success: false,
      message: `error while analyzing resume ${error.message}`,
    });
  }
};

export const generateQuestions = async (req, res) => {
  try {
    let { role, experience, mode, resumeText, projects, skills } = req.body;
    role = role?.trim();
    experience = experience?.trim();
    mode = mode?.trim();

    if (!role || !experience || !mode) {
      return res.status(400).json({
        success: false,
        message: "Role,experience and mode is required",
      });
    }
    const user = await User.findById(req.userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    if (user.credits < 50) {
      return res.status(400).json({
        success: false,
        message: "Not enough credits. Minium 50 Credits required",
      });
    }
    const projectText =
      Array.isArray(projects) && projects.length ? projects.join(", ") : "None";
    const skillText =
      Array.isArray(skills) && skills.length ? skills.join(", ") : "None";

    const safeResume = resumeText?.trim() || "None";

    const userPrompt = `
    Role : ${role},
    Experience : ${experience},
    InterviewMode : ${mode},
    Projects : ${projectText},
    skills : ${skillText},
    resume : ${safeResume}`;

    const messages = [
      {
        role: "system",
        content: `        You are a real human interviewer conducting a professional interview.

Speak in simple, natural English as if you are directly talking to the candidate.

Generate exactly 5 interview questions.

Strict Rules:
- Each question must contain between 15 and 25 words.
- Each question must be a single complete sentence.
- Do NOT number them.
- Do NOT add explanations.
- Do NOT add extra text before or after.
- One question per line only.
- Keep language simple and conversational.
- Questions must feel practical and realistic.

Difficulty progression:
Question 1 → easy  
Question 2 → easy  
Question 3 → medium  
Question 4 → medium  
Question 5 → hard  

Make questions based on the candidate’s role, experience,interviewMode, projects, skills, and resume details.`,
      },
      {
        role: "user",
        content: userPrompt,
      },
    ];
    const aiResponse = await AskAi(messages);

    if (!aiResponse || !aiResponse.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "AI returned empty response" });
    }

    const questionArray = aiResponse
      .split("\n")
      .map((q) => q.trim())
      .map((q) => q.replace(/^(\d+[\.\)]|[-*])\s*/, ""))
      .filter((q) => q.length > 0)
      .slice(0, 5);

    if (questionArray.length === 0) {
      return res
        .status(500)
        .json({ success: false, message: "Ai Failed to generate questions" });
    }
    if (questionArray.length < 5) {
      return res.status(502).json({
        success: false,
        message: "AI did not generate enough questions. Please try again.",
      });
    }

    user.credits -= 50;
    await user.save();

    const interview = await Interview.create({
      userId: user._id,
      role,
      experience,
      mode,
      resumeText: safeResume,
      questions: questionArray.map((q, index) => ({
        question: q,
        difficulty: ["easy", "easy", "medium", "medium", "hard"][index],
        timeLimit: [60, 60, 90, 90, 120][index],
      })),
    });

    return res.json({
      interviewId: interview._id,
      creditsLeft: user.credits,
      userName: user.name,
      questions: interview.questions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Failed to Create Interview ${error.message}`,
    });
  }
};

export const submitAnswer = async (req, res) => {
  try {
    const { interviewId, answer, timeTaken } = req.body;
    const questionIndex = Number(req.body.questionIndex);

    if (!interviewId || Number.isNaN(questionIndex)) {
      return res.status(400).json({
        success: false,
        message: "interviewId and a valid questionIndex are required",
      });
    }

    const interview = await Interview.findById(interviewId);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    const question = interview.questions[questionIndex];

    if (!question) {
      return res.status(400).json({
        success: false,
        message: "Invalid question index",
      });
    }

    const trimmedAnswer = typeof answer === "string" ? answer.trim() : "";

    // this fun tell user didn't submit an aswer
    if (!trimmedAnswer) {
      question.score = 0;
      question.feedback = "You did not submit an answer";
      question.answer = "";

      await interview.save();

      return res.json({
        feedback: question.feedback,
      });
    }

    if (typeof timeTaken === "number" && timeTaken > question.timeLimit) {
      question.score = 0;
      question.feedback = "Time Limit exceeded. Answer not evaluated";
      question.answer = trimmedAnswer;

      await interview.save();
      return res.json({ feedback: question.feedback });
    }

    const messages = [
      {
        role: "system",
        content: `
You are a professional human interviewer evaluating a candidate's answer in a real interview.

Evaluate naturally and fairly, like a real person would.

Score the answer in these areas (0 to 10):

1. Confidence – Does the answer sound clear, confident, and well-presented?
2. Communication – Is the language simple, clear, and easy to understand?
3. Correctness – Is the answer accurate, relevant, and complete?

Rules:
- Be realistic and unbiased.
- Do not give random high scores.
- If the answer is weak, score low.
- If the answer is strong and detailed, score high.
- Consider clarity, structure, and relevance.

Calculate:
finalScore = average of confidence, communication, and correctness (rounded to nearest whole number).

Feedback Rules:
- Write natural human feedback.
- 10 to 15 words only.
- Sound like real interview feedback.
- Can suggest improvement if needed.
- Do NOT repeat the question.
- Do NOT explain scoring.
- Keep tone professional and honest.

Return ONLY valid JSON, no markdown formatting, no code fences, no explanation, in this format:

{
  "confidence": number,
  "communication": number,
  "correctness": number,
  "finalScore": number,
  "feedback": "short human feedback"
}
`,
      },
      {
        role: "user",
        content: `
Question: ${question.question}
Answer: ${trimmedAnswer}
`,
      },
    ];

    const aiResponse = await AskAi(messages);

    let parsed;
    try {
      parsed = safeJsonParse(aiResponse);
    } catch (parseErr) {
      console.log("Failed to parse AI evaluation response:", aiResponse);
      // Don't let a bad AI response silently drop the user's answer —
      // save what they submitted and give generic feedback rather than 500ing.
      question.answer = trimmedAnswer;
      question.score = 0;
      question.feedback =
        "Answer received, but evaluation failed. It will be reviewed manually.";
      await interview.save();

      return res.status(200).json({ feedback: question.feedback });
    }

    question.answer = trimmedAnswer;
    question.confidence = parsed.confidence;
    question.communication = parsed.communication;
    question.correctness = parsed.correctness;
    question.feedback = parsed.feedback;
    question.score = parsed.finalScore;

    await interview.save();

    return res.status(200).json({ feedback: parsed.feedback });
  } catch (error) {
    console.log("Error submitting answer:", error);
    return res.status(500).json({
      success: false,
      message: `Failed to submit answer: ${error.message}`,
    });
  }
};

export const finishInterview = async (req, res) => {
  try {
    const { interviewId } = req.body;

    if (!interviewId) {
      return res
        .status(400)
        .json({ success: false, message: "interviewId is required" });
    }

    const interview = await Interview.findById(interviewId);
    if (!interview) {
      return res
        .status(404)
        .json({ success: false, message: "Failed to find interview" });
    }
    const totalQuestions = interview.questions.length;

    let totalScore = 0;
    let totalConfidence = 0;
    let totalCommunication = 0;
    let totalCorrectness = 0;

    interview.questions.forEach((q) => {
      totalScore += q.score || 0;
      totalConfidence += q.confidence || 0;
      totalCommunication += q.communication || 0;
      totalCorrectness += q.correctness || 0;
    });

    const finalScore = totalQuestions ? totalScore / totalQuestions : 0;

    const avgConfidence = totalQuestions ? totalConfidence / totalQuestions : 0;
    const avgCommunication = totalQuestions
      ? totalCommunication / totalQuestions
      : 0;
    const avgCorrectness = totalQuestions
      ? totalCorrectness / totalQuestions
      : 0;

    interview.finalScore = finalScore;
    interview.status = "Completed";

    await interview.save();

    return res.status(200).json({
      finalScore: Number(finalScore.toFixed(1)),
      confidence: Number(avgConfidence.toFixed(1)),
      communication: Number(avgCommunication.toFixed(1)),
      correctness: Number(avgCorrectness.toFixed(1)),
      questionWiseScore: interview.questions.map((q) => ({
        question: q.question,
        score: q.score || 0,
        feedback: q.feedback || "",
        confidence: q.confidence || 0,
        communication: q.communication || 0,
        correctness: q.correctness || 0,
      })),
    });
  } catch (error) {
    console.log("Error finishing interview:", error);
    return res.status(500).json({
      success: false,
      message: `Failed to finish interview: ${error.message}`,
    });
  }
};


export const getMyInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select("role experience mode finalScore status createdAt");

    return res.status(200).json({ success: true, interviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInterviewReport = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res
        .status(404)
        .json({ success: false, message: "Interview Details not Found" });
    }
    const totalQuestions = interview.questions.length;

    let totalConfidence = 0;
    let totalCommunication = 0;
    let totalCorrectness = 0;
    let totalScore = 0;

    interview.questions.forEach((q) => {
      totalScore += q.score || 0;
      totalConfidence += q.confidence || 0;
      totalCommunication += q.communication || 0;
      totalCorrectness += q.correctness || 0;
    });

    const finalScore = totalQuestions ? totalScore / totalQuestions : 0;
    const avgConfidence = totalQuestions ? totalConfidence / totalQuestions : 0;
    const avgCommunication = totalQuestions
      ? totalCommunication / totalQuestions
      : 0;
    const avgCorrectness = totalQuestions
      ? totalCorrectness / totalQuestions
      : 0;

    return res.status(200).json({
      finalScore: interview.finalScore,
      confidence: Number(avgConfidence.toFixed(1)),
      communication: Number(avgCommunication.toFixed(1)),
      correctness: Number(avgCorrectness.toFixed(1)),
      questionWiseScore: interview.questions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: `Error in inerview Report ${error.message}`,
    });
  }
};
