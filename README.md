# Factify AI 🛡️

Factify AI is a cutting-edge, AI-powered content analysis platform designed to combat misinformation and verify digital authenticity. By leveraging advanced machine learning models, Factify AI analyzes text, images, audio, video, and URLs to detect deepfakes, bias, and manipulation.

## 🚀 Key Features

- **Multi-Format Analysis**: Verify content across various formats:
  - 📝 **Text**: Detect misinformation, bias, and emotional manipulation using **Llama 3.3**.
  - 🖼️ **Image**: Real-time visual analysis using **Llama 3.2 Vision** (with automatic contextual fallback).
  - 🎙️ **Audio**: Local transcription (Whisper) combined with AI analysis.
  - 🎥 **Video**: Frame-by-frame and audio analysis for sophisticated alterations.
  - 🌐 **URL**: Fetch and analyze entire web pages for credibility.
- **Detailed Insights**: Get a comprehensive **Credibility Score** (0-100), risk levels (Reliable, Suspicious, High-Risk), and AI-generated reasoning.
- **Historical Tracking**: Keep track of your previous analyses stored securely in **Supabase**.
- **Modern UI**: Sleek, dark-mode first design with glassmorphism aesthetics.

## 🛠️ Tech Stack

- **Frontend**: [React](https://reactjs.org/) with [Vite](https://vitejs.dev/)
- **Styling**: Vanilla CSS & [Lucide Icons](https://lucide.dev/)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL & Auth)
- **AI Engine**: [Groq AI](https://groq.com/) (Llama 3.3, Llama 3.2 Vision, Mixtral)
- **Backend**: Node.js & Express (API Layer)

## 🚦 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- A Supabase account and project
- A Groq AI API key

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mahdimechergui/Factify-AI.git
   cd Factify-AI
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   cd server
   npm install
   cd ..
   ```

3. **Database Setup:**
   Run the SQL provided in `server/schema.sql` in your Supabase SQL Editor. Ensure Row Level Security (RLS) policies are configured to allow `INSERT` for authenticated users.

4. **Environment Variables:**
   Create `.env` files with your keys (see `.env.example`).

### Running the App

```bash
npm start
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📄 License

This project is licensed under the ISC License.

---
*Built with ❤️ to make the internet a safer place.*