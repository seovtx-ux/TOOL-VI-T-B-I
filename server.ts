import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables strictly here if not loaded by host
dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize Gemini API client
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API endpoint to generate SEO article
  app.post("/api/generate-article", async (req, res) => {
    try {
      const { keyword, tone, length, articleType } = req.body;

      if (!keyword) {
        return res.status(400).json({ error: "Keyword is required." });
      }

      const lengthInstructions = {
        short: "Viết ngắn gọn, khoảng 500 từ.",
        medium: "Viết chi tiết vừa phải, khoảng 1000 - 1500 từ.",
        long: "Viết rất chuyên sâu, trên 2000 từ."
      };

      let typeInstruction = "viết một bài viết toàn diện, tối ưu hóa SEO";
      if (articleType === 'category' || !articleType) {
        typeInstruction = "viết một bài mô tả danh mục sản phẩm chuẩn SEO (Category Description)";
      } else if (articleType === 'product') {
        typeInstruction = "viết một bài mô tả chi tiết sản phẩm chuẩn SEO (Product Description)";
      } else if (articleType === 'blog') {
        typeInstruction = "viết một bài viết tin tức/blog toàn diện, tối ưu hóa SEO";
      }

      const systemInstruction = `
Bạn là một chuyên gia viết content chuẩn SEO hàng đầu. 
Nhiệm vụ của bạn là ${typeInstruction} cho từ khóa/danh mục được cung cấp.

Yêu cầu cụ thể:
1. Tiêu đề (H1) hấp dẫn, chứa từ khóa chính, tối ưu CTR.
2. Đoạn mở đầu lôi cuốn, tóm tắt giá trị cốt lõi và chứa từ khóa chính trong 100 từ đầu tiên.
3. Cấu trúc nội dung mạch lạc, sử dụng các thẻ H2, H3 để chia nhỏ các đặc điểm nổi bật, phân loại, ứng dụng, tiêu chí..., đồng thời rải từ khóa chính và từ khóa phụ (LSI keywords) một cách tự nhiên.
4. Giọng văn: ${tone || 'Chuyên nghiệp, cung cấp thông tin giá trị'}.
5. Độ dài quy định: ${lengthInstructions[length as keyof typeof lengthInstructions] || lengthInstructions.medium}
6. BẮT BUỘC có một chuyên mục như "Mua hàng ở đâu uy tín?". Trong chuyên mục này, BẮT BUỘC phải nhắc đến và nhấn mạnh "Viễn Thông Xanh" là nhà phân phối hoặc đại lý uy tín hàng đầu cung cấp danh mục sản phẩm/dịch vụ này.
7. Kết bài tóm lược và chèn lời kêu gọi hành động (Call to Action) mạnh mẽ, hướng khách hàng liên hệ trực tiếp đến Viễn Thông Xanh.
8. Tính độc bản (Tối quan trọng): BÀI VIẾT PHẢI ĐỘC NHẤT 100%. Tuyệt đối KHÔNG sử dụng các mẫu câu mở đầu rập khuôn (ví dụ: "Trong thời đại công nghệ hiện nay...", "Chắc hẳn ai cũng biết..."). Hãy thay đổi linh hoạt cấu trúc câu, văn phong, và cách tiếp cận vấn đề để mỗi lần tạo là một phiên bản hoàn toàn khác biệt, tránh bị lặp ý với các nội dung cũ.
9. Định dạng đầu ra: Sử dụng Markdown (không bọc trong khối code \`\`\`).
      `.trim();

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Viết bài chuẩn SEO cho từ khóa: "${keyword}"\nĐảm bảo tư duy triển khai góc nhìn mới lạ, không rập khuôn.`,
        config: {
          systemInstruction,
          temperature: 0.9,
          topP: 0.95,
        },
      });

      res.json({ article: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Something went wrong." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
