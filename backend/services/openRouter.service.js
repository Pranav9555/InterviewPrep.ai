import axios from "axios";

export const AskAi = async (messages) => {
  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-4o-mini",
        messages: messages,
      },
      {
        headers : {
          Authorization : `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const content = response?.data?.choices?.[0]?.message?.content;

    if(!content || !content.trim()) {
    throw new Erro("AI returned empty response");
    }
    return content;
  } catch (error) {
    console.log("openRouter ", error.message);
    throw new Error("OpenRouter api error");
  }
};
