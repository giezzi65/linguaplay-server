import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { syncDB, Quiz, User } from './models/index.js'; 
import authRoutes from './routes/auth.js';
import quizRoutes from './routes/quizzes.js';
import uploadRouter from './routes/upload.js';
import bcrypt from 'bcryptjs';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// --- ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api', uploadRouter);

// --- DB SYNC & SEED ---
const seedAdmin = async () => {
    const adminEmail = 'soporte.tecnico@crlingua.com';
    const exists = await User.findOne({ where: { username: adminEmail } });
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    if (!exists) {
        await User.create({
            username: adminEmail,
            password: hashedPassword,
            fullName: 'Soporte Técnico',
            role: 'admin'
        });
        console.log('Admin User Created:', adminEmail);
    } else {
        exists.password = hashedPassword;
        await exists.save();
        console.log('Admin password verified/reset to: admin123');
    }
};

syncDB().then(() => {
    seedAdmin();
});

// --- SOCKET.IO GAME LOGIC ---
const rooms = {}; 
const generatePin = () => Math.floor(1000 + Math.random() * 9000).toString();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('create_game', async ({ quizId, quizData }) => {
    const pin = generatePin();
    let selectedQuiz = quizData;

    if (quizId && !selectedQuiz) {
        try {
            const q = await Quiz.findByPk(quizId);
            if (q) selectedQuiz = q.toJSON();
        } catch (e) {
            console.error('Error fetching quiz', e);
        }
    }

    if (!selectedQuiz) {
        socket.emit('error', 'No quiz provided');
        return;
    }

    rooms[pin] = {
      hostId: socket.id,
      players: [],
      status: 'lobby',
      quiz: selectedQuiz,
      currentCorrectAnswer: null,
      currentQuestion: null
    };
    socket.join(pin);
    socket.emit('game_created', pin);
    console.log('Game created with PIN:', pin);
  });

  socket.on('start_game', (pin) => {
    if (rooms[pin]) {
      rooms[pin].status = 'playing';
      io.to(pin).emit('game_started');
    }
  });

  socket.on('join_game', ({ pin, name }) => {
    const room = rooms[pin];
    if (room) {
      room.players.push({ id: socket.id, name, score: 0 });
      socket.join(pin);
      io.to(room.hostId).emit('player_joined', { id: socket.id, name });
      socket.emit('joined_success', { pin });
      
      if (room.currentQuestion) {
        socket.emit('new_question', { question: room.currentQuestion });
      }
    } else {
      socket.emit('error', 'Game not found');
    }
  });

  socket.on('set_correct_answer', ({ pin, answer, questionData }) => {
      const room = rooms[pin];
      if(room) {
          room.currentCorrectAnswer = answer;
          
          if (questionData) {
            room.currentQuestion = questionData;
            io.to(pin).emit('new_question', { question: questionData });
            // console.log('Question sent to players:', questionData.text);
          }
      }
  });

  socket.on('submit_answer', ({ pin, answer }) => {
    const room = rooms[pin];
    if(room) {
        const player = room.players.find(p => p.id === socket.id);
        if (player) {
            let isCorrect = false;
            const question = room.currentQuestion;
            
            // Validate answer based on question type
            if (question.type === 'short-answer') {
                // Case-insensitive comparison for short answer
                const correctAnswer = (question.correctAnswer || '').toLowerCase().trim();
                const playerAnswer = (answer || '').toLowerCase().trim();
                isCorrect = playerAnswer === correctAnswer;
            } else if (question.type === 'dictation') {
                // Same logic as short answer
                const correctAnswer = (question.correctAnswer || '').toLowerCase().trim();
                const playerAnswer = (answer || '').toLowerCase().trim();
                isCorrect = playerAnswer === correctAnswer;
            } else if (question.type === 'true-false') {
                // For true/false, answer is 'true' or 'false' string
                const correctIndex = question.correctIndex;
                const correctAnswer = correctIndex === 0 ? 'true' : 'false';
                isCorrect = answer.toLowerCase() === correctAnswer;
            } else if (question.type === 'matching') {
                const correctPairs = room.currentCorrectAnswer || [];
                if (Array.isArray(answer) && Array.isArray(correctPairs)) {
                    // Check if every pair in answer exists in correctPairs
                    const isAllCorrect = answer.every(ansPair => {
                        return correctPairs.some(cp => 
                            cp.left === ansPair.left && cp.right === ansPair.right
                        );
                    });
                     // Also check length to ensure no missing pairs
                    isCorrect = isAllCorrect && answer.length === correctPairs.length;
                }
            } else if (question.type === 'word-order') {
                const correctOrder = room.currentCorrectAnswer || [];
                if(Array.isArray(answer) && Array.isArray(correctOrder)) {
                    isCorrect = JSON.stringify(answer) === JSON.stringify(correctOrder)
                }
            } else {
                // Multiple choice - compare color
                isCorrect = answer === room.currentCorrectAnswer;
            }
            
            const points = isCorrect ? 1000 : 0;
            player.score += points;
            io.to(room.hostId).emit('new_answer', { playerId: socket.id });
        }
    }
  });

  socket.on('time_up', (pin) => {
    const room = rooms[pin];
    if(room) {
        const leaderboard = [...room.players]
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);
        io.to(pin).emit('round_ended', { leaderboard });
        room.players.forEach(p => {
             io.to(p.id).emit('player_result', { score: p.score });
        });
    }
  });

  socket.on('next_round', (pin) => io.to(pin).emit('game_started'));
});

const PORT = 5000;
httpServer.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});
