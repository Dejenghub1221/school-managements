import { login, forgotPassword } from '../API/auth.js';

export const AuthController = {
  login,
  forgotPassword,
  async getHealth(req, res) {
    res.json({
      status: 'online',
      name: 'School Management API',
      version: '1.0.0',
      appUrl: '/'
    });
  }
};

export default AuthController;

