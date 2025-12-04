import express from 'express';
import { env } from './config/env';
import { runMigrations } from './database/migrate';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import { errorHandler } from './middleware/error-handler';
import { securityHeaders } from './middleware/security';

const app = express();

app.use(securityHeaders);
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/', userRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
  });
});

app.use(errorHandler);

runMigrations();

app.listen(env.port, () => {
  console.log(`Server running on port ${env.port}`);
  console.log(`Environment: ${env.nodeEnv}`);
});
