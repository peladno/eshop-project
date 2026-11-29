import { Router } from 'express';
import UserController from '../controllers/user.controller.js';
import { userAuth } from '../middlewares/auth.middleware.js';
import {
  loginSchema,
  signupSchema,
  validateBody,
} from '../middlewares/validate.middleware.js';

const userRouter = Router();

userRouter.post('/signup', validateBody(signupSchema), UserController.signUp);
userRouter.post('/login', validateBody(loginSchema), UserController.login);
userRouter.get('/logout', UserController.logOut);
userRouter.get('/login/success', userAuth, UserController.loginSuccess);

export default userRouter;
