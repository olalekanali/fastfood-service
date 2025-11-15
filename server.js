import express from 'express';
import dotenv from 'dotenv';
import helmet from 'helmet';
import authRoutes from './src/routes/authRoutes.js';

const app = express();
dotenv.config();

// Middlewares
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/auth', authRoutes);

app.get('/', (req, res) => {
  res.send('Welcome to the FastFood API');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});