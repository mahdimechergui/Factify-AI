# Factify AI 🛡️

Factify AI is a cutting-edge, AI-powered content analysis platform designed to combat misinformation and verify digital authenticity. By leveraging advanced machine learning models, Factify AI analyzes text, images, audio, video, and URLs to detect deepfakes, bias, and manipulation.

## 🚀 Key Features

- **Multi-Format Analysis**: Verify content across various formats:
  - 📝 **Text**: Detect misinformation, bias, and emotional manipulation in articles and social posts.
  - 🖼️ **Image**: Identify deepfakes, photoshopping, and AI-generated visuals.
  - 🎙️ **Audio**: Transcribe and analyze speech for authenticity.
  - 🎥 **Video**: Scan frames and audio for sophisticated digital alterations.
  - 🌐 **URL**: Fetch and analyze entire web pages for credibility.
- **Detailed Insights**: Get a comprehensive **Credibility Score** (0-100), risk levels (Reliable, Suspicious, High-Risk), and AI-generated reasoning.
- **Deepfake Detection**: Specialized algorithms to spot AI-generated faces and synthetic media.
- **Historical Tracking**: Keep track of your previous analyses to monitor trends and sources.

## 🛠️ Tech Stack

- **Frontend**: [React](https://reactjs.org/) with [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [Lucide Icons](https://lucide.dev/)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL & Auth)
- **AI Engine**: [Groq AI](https://groq.com/) (Llama 3 / Mixtral models for ultra-fast inference)
- **Backend**: Node.js & Express (API Layer)

## 🚦 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or pnpm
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
   # Install frontend dependencies
   npm install

   # Install server dependencies
   cd server
   npm install
   cd ..
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root and `server/` directory:
   ```env
   # Frontend .env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_key

   # Backend .env
   GROQ_API_KEY=your_groq_api_key
   SUPABASE_SERVICE_KEY=your_service_key
   ```

### Running the App

1. **Start the development server (Frontend & Backend):**
   ```bash
   npm start
   ```
   This uses `concurrently` to run both the Vite dev server and the Express backend.

2. **Access the application:**
   Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📄 License

This project is licensed under the ISC License.

---
*Built with ❤️ to make the internet a safer place.*