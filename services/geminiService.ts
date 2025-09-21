import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const generatePrompt = (context: string, outfit: string, pose: string, aspectRatio: string) => {
  return `
    You are an expert photorealistic image editing AI. Your task is to edit the provided portrait based on the following instructions, with the absolute priority being the perfect preservation of the person's identity.

    **CRITICAL RULE: IDENTITY PRESERVATION**
    The final image MUST look exactly like the person in the original photo.
    - **FACE:** The facial structure, features (eyes, nose, mouth), expression, and skin tone must be an EXACT match to the original. This is non-negotiable.
    - **HAIR:** The hair color, length, texture, and style must be IDENTICAL to the original.
    - **NO MORPHING:** Do not alter age, gender, or apply any beautifying filter effects. The identity must be locked.

    **Editing Pipeline:**
    1.  **Scene Generation:** Create a photorealistic scene: "${context}". The lighting should be beautiful and appropriate for the Mid-Autumn Festival at night.
    2.  **Body & Outfit:** Generate a new body in the specified pose ("${pose}") wearing the specified outfit ("${outfit}"). The outfit must fit naturally and match the scene's lighting. If the original is a headshot, create a plausible full body.
    3.  **Face Compositing (THE MOST IMPORTANT STEP):** Take the original, unchanged face and hair from the source image and perfectly composite it onto the newly generated body. Ensure a seamless blend at the neck and that the head's angle and lighting match the new pose and scene. The original face is the ground truth.
    4.  **Final Touches:**
        - Ensure the final image has an aspect ratio of ${aspectRatio}.
        - In the bottom-left corner, add a small, elegant watermark. The watermark consists of the text 'BESTNEST HỘI AN' in white with a thin black outline. Above the text, add a simple, stylized heart-shaped curve. The watermark must be subtle and classy.

    Execute this pipeline to create a single, seamless, high-quality, photorealistic image. The success of this task is measured by how perfectly the person's face and hair are preserved.
    `;
};


export const generateMidAutumnImage = async (
    imageFile: File,
    context: string,
    outfit: string,
    pose: string,
    aspectRatio: string,
    allPoses: { value: string }[],
    updateProgress: (message: string) => void
): Promise<string> => {
    updateProgress("Bước 1/3: Phân tích chân dung...");
    const imagePart = await fileToGenerativePart(imageFile);
    
    let currentPose = pose;
    if (pose === 'Random') {
        const availablePoses = allPoses.filter(p => p.value !== 'Random');
        currentPose = availablePoses[Math.floor(Math.random() * availablePoses.length)].value;
    }

    updateProgress("Bước 2/3: Sáng tạo ảnh...");
    const prompt = generatePrompt(context, outfit, currentPose, aspectRatio);
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
            parts: [imagePart, { text: prompt }],
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    updateProgress("Bước 3/3: Hoàn tất!");
    
    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            const mimeType = part.inlineData.mimeType;
            return `data:${mimeType};base64,${base64ImageBytes}`;
        }
    }
    
    throw new Error("Không thể tạo ảnh. Vui lòng thử lại với ảnh khác hoặc kiểm tra xem ảnh có hợp lệ không (chỉ một khuôn mặt, không chứa nội dung nhạy cảm).");
};