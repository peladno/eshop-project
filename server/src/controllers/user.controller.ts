import type { Request, Response } from 'express';
import UserModel from '../models/user.model.js';
import { signUserToken } from '../middlewares/auth.middleware.js';
import { sendWelcomeEmail } from '../utils/mailer.js';
import type { LoginInput, SignupInput } from '../types/domain.types.js';

export const UserController = {
  async signUp(req: Request, res: Response): Promise<void> {
    const payload = req.body as SignupInput;

    const alreadyExists = await UserModel.existsByUsernameOrEmail(
      payload.username,
      payload.email
    );
    if (alreadyExists) {
      res.status(409).json({
        success: false,
        message: 'User already exists',
      });
      return;
    }

    const createdUser = await UserModel.create(payload);
    void sendWelcomeEmail(createdUser.name, createdUser.email);

    res.status(200).json({
      success: true,
      message: 'success',
      user: createdUser,
    });
  },

  async login(req: Request, res: Response): Promise<void> {
    const { username, password } = req.body as LoginInput;
    const verifiedUser = await UserModel.verifyCredentials(username, password);

    if (!verifiedUser) {
      res.status(401).json({
        message: 'Username or password incorrect',
      });
      return;
    }

    const token = signUserToken(verifiedUser);
    res.status(200).json({
      user: verifiedUser,
      token,
    });
  },

  async loginSuccess(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({
        auth: false,
        message: 'Unauthorized',
      });
      return;
    }

    const freshUser = await UserModel.findById(req.user._id);
    if (!freshUser) {
      res.status(401).json({
        auth: false,
        message: 'Unauthorized',
      });
      return;
    }

    res.status(200).json({
      auth: true,
      message: 'success user',
      user: freshUser,
    });
  },

  async logOut(_req: Request, res: Response): Promise<void> {
    res.clearCookie('connect.sid').status(200).send('Logout successfully');
  },
};

export default UserController;
