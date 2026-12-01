import express from 'express';
import { AuthController } from '../controllers/auth.controller.js';

const router = express.Router();

router.get('/health', AuthController.getHealth);
router.post('/login', AuthController.login);
router.post('/forgot-password', AuthController.forgotPassword);

export default router;

