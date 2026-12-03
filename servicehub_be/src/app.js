import express from 'express';
import cors from 'cors';

const app = express();
import serviceRequestRoutes from './routing/service-request.routes.js';
import categoryRoutes from './routing/category.routes.js';
import availabilityRoutes from './routing/availability.routes.js';
import assetsRoutes from './routing/assets.routes.js'
import projectsRoutes from './routing/projects.routes.js';

app.use(cors());
// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ServiceHub API is running'
  });
});
app.use(express.json());

// API routes
app.use('/api/service-requests', serviceRequestRoutes);
app.use('/api/assets', assetsRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/projects', projectsRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});
export default app;