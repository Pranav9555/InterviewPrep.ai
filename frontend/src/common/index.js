const backendUrl = import.meta.env.VITE_API_URL;

const summaryApi = {
  user: {
    url: `${backendUrl}/api/user/current-user`,
  },
  auth: {
    url: `${backendUrl}/api/auth/google`,
  },
  logout: {
    url: `${backendUrl}/api/auth/logout`,
  },
  resumeUpload: {
    url: `${backendUrl}/api/interview/resume`,
  },
  GenerateQuestions: {
    url: `${backendUrl}/api/interview/generate-questions`,
  },
  submitAnswer: {
    url: `${backendUrl}/api/interview/submit-answer`,
  },
  interviewFinish: {
    url: `${backendUrl}/api/interview/finish`,
  },
    getInterviewDetails : {
    url : `${backendUrl}/api/interview/get-interview`
  },
  getInterviewReport : {
    url : `${backendUrl}/api/interview/report/`
  }
};

export default summaryApi;
