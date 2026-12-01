// Backward compatibility entrypoint delegating to server.js
import './server.js';
export { app } from './app.js';
export { startServer } from './server.js';
