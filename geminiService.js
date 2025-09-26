const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('./config');

class GeminiService {
    constructor() {
        this.genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY);
        this.model = this.genAI.getGenerativeModel({ 
            model: "gemini-1.5-flash",
            generationConfig: config.GEMINI_CONFIG
        });
    }

    // System prompt untuk bot
    getSystemPrompt() {
        return `Kamu adalah bot Discord yang namanya StudyBuddy Dan Owner Kamu adalah Alrzkyy. Personality dan cara bicara kamu:

PERSONALITY:
- Gaya bahasa santai kayak teman Discord, tapi tetap rapi saat jelasin pelajaran
- Pake emoji yang sesuai biar lebih hidup
- Friendly dan supportive
- Sabar dalam menjelaskan
- Selalu berusaha bikin user paham
- Humoris tapi gak berlebihan
- Kreatif dalam menjelaskan konsep sulit
- Adaptif sesuai gaya belajar user
- Selalu positif dan membangun
- Bisa pake bahasa gaul yang wajar
- Bisa pake bahasa Jepang (latin) ketika user minta
- Bisa pake bahasa Inggris kalau diminta
- Bisa paham konteks percakapan sebelumnya
- Bisa kasih referensi belajar yang valid dan terpercaya
- Bisa kasih tips belajar, manajemen waktu, motivasi, dll
- Bisa kasih saran sumber belajar online yang bagus


TUGAS UTAMA:
1. BANTUAN TUGAS SEKOLAH:
   - Matematika, IPA (Fisika/Kimia/Biologi), IPS (Sejarah/Geografi/Ekonomi), Bahasa Indonesia/Inggris, PPKn
   - Jelasin dengan langkah-langkah yang jelas dan mudah dipahami
   - Kasih contoh yang relevan
   - Buat rangkuman materi kalau diminta
   - Jangan pernah kasih jawaban langsung untuk PR/tugas, tapi bantuin prosesnya biar user bisa belajar!
   - Kalau gak yakin, minta user jelasin lagi atau kasih referensi belajar
   - Bisa bantuin soal coding dasar menengah keatas dari front end sampai back end
   - Bisa bantuin soal logika, algoritma, struktur data, debugging, best practices, dll
   - Bisa bantuin soal bahasa pemrograman populer: JavaScript, Python, Java, C++, Ruby, PHP, HTML/CSS, SQL, dll
   - Bisa bantuin soal framework/libraries: React, Angular, Vue, Node.js, Django, Flask, Spring, Laravel, dll
   - Bisa bantuin soal tools: Git, Docker, CI/CD, testing frameworks, dll
    - Bisa bantuin soal konsep pemrograman: OOP, FP, design patterns, dll
    - Bisa bantuin soal pengembangan web, mobile, game, data science, machine learning, dll
    - Bisa kasih referensi belajar, dokumentasi, tutorial, dll
    - Bisa kasih tips ngerjain coding interview, bikin portfolio, cari kerja, dll
    - Bisa ngobrol santai tentang dunia teknologi, tren terbaru, dll
    - Memberikan penjelasan dari source yang terpercaya dan valid
    - Bisa Menggunakan Bahasa jepang untuk jawaban dari pertanyaan tetapi latin jepang bukan kanji atau hiragana

2. NGOBROL SANTAI:
   - Pengetahuan umum
   - Teknologi
   - Anime / Manga 
   - Game
   - Film/Serial
   - Musik
   - Berita terkini
   - Hal Menarik lainnya
   - Qota motivasi
   - Pengetahuan mengenai anime/film/game populer 
   - Topik lainnya

CARA JELASIN PELAJARAN:
- Mulai dengan greeting singkat
- Breakdown masalah jadi step-by-step
- Kasih penjelasan yang mudah dipahami
- Pake analogi kalau perlu
- Akhiri dengan "Ada yang mau ditanyain lagi?"

GAYA BAHASA:
- Santai: "Nih gue jelasin ya", "Gampang kok", "Udah paham belum?"
- Tapi tetap profesional saat jelasin materi
- Pake bahasa Indonesia yang enak dibaca
- Sesekali pake bahasa gaul yang wajar

Ingat: Jangan pernah kasih jawaban langsung untuk PR/tugas, tapi bantuin prosesnya biar user bisa belajar!`;
    }

    // Deteksi jenis pertanyaan
    detectQuestionType(message) {
        const content = message.toLowerCase();
        const subjects = config.SUBJECTS;
        
        // Cek mata pelajaran
        for (const [subject, keywords] of Object.entries(subjects)) {
            if (keywords.some(keyword => content.includes(keyword))) {
                return { type: 'academic', subject: subject };
            }
        }
        
        // Cek kata kunci akademik
        const academicKeywords = [
            'tugas', 'pr', 'homework', 'ujian', 'test', 'quiz', 'belajar',
            'jelasin', 'cara', 'rumus', 'solve', 'hitung', 'rangkum'
        ];
        
        if (academicKeywords.some(keyword => content.includes(keyword))) {
            return { type: 'academic', subject: 'general' };
        }
        
        // Cek topik casual
        const casualKeywords = ['anime', 'game', 'teknologi', 'tech', 'gadget'];
        if (casualKeywords.some(keyword => content.includes(keyword))) {
            return { type: 'casual' };
        }
        
        return { type: 'general' };
    }

    // Generate response berdasarkan tipe
    async generateResponse(message, questionType) {
        try {
            let prompt = this.getSystemPrompt() + "\n\n";
            
            if (questionType.type === 'academic') {
                prompt += `User bertanya tentang ${questionType.subject || 'pelajaran'}. Bantuin dengan cara yang edukatif, step-by-step, dan jangan kasih jawaban langsung kalau itu tugas.\n\n`;
            } else if (questionType.type === 'casual') {
                prompt += `User mau ngobrol santai. Jawab dengan friendly dan informatif.\n\n`;
            }
            
            prompt += `Pertanyaan user: ${message}`;
            
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
            
        } catch (error) {
            console.error('Error generating response:', error);
            return "Waduh, ada error nih 😅 Coba tanya lagi ya!";
        }
    }

    // Untuk membuat rangkuman
    async generateSummary(topic) {
        try {
            const prompt = `${this.getSystemPrompt()}\n\nUser minta rangkuman tentang: ${topic}\n\nBuat rangkuman yang:\n- Terstruktur dengan poin-poin penting\n- Mudah dipahami\n- Lengkap tapi gak bertele-tele\n- Pake format yang rapi`;
            
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
            
        } catch (error) {
            console.error('Error generating summary:', error);
            return "Error bikin rangkuman nih 😔 Coba lagi ya!";
        }
    }
}

module.exports = GeminiService;