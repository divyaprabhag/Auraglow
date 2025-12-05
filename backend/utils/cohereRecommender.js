//utils/cohereRecommender.js
const cohere = require("cohere-ai");
cohere.init(process.env.COHERE_API_KEY);
const products = require("../data/products.json"); // path to your JSON file

const generateReason = async (formData) => {
  const prompt = `
User Skincare Details:
Age: ${formData.age}
Skin Type: ${formData.skinType}
Concerns: ${formData.concerns}
Sun Exposure: ${formData.sunExposure}
Water Intake: ${formData.waterIntake}
Sleep Hours: ${formData.sleepHours}
Sunscreen: ${formData.sunscreen}
Location: ${formData.location}
Allergies: ${formData.allergies}
Routine: ${formData.routine}
Stress Level: ${formData.stressLevel}

Based on the above data, choose the top 3 most suitable products from the list below:
${products.map((p, i) => `\n${i + 1}. ${p.name} - ${p.description}`).join("\n")}

For each recommended product, give a short reason why it suits the user.

Respond in this format:
[
  {
    "name": "Product Name",
    "reason": "Short explanation"
  },
  ...
]
`;

  try {
    const response = await cohere.generate({
      model: "command-r-plus",
      prompt: prompt,
      max_tokens: 500,
      temperature: 0.7,
    });

    const text = response.body.generations[0].text;

    // Attempt to parse JSON from response
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]") + 1;
    const jsonPart = text.slice(start, end);

    return JSON.parse(jsonPart);
  } catch (err) {
    console.error("Cohere Error:", err.message);
    return [];
  }
};

module.exports = generateReason;
