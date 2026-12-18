import { Router } from 'express';

import { authController as c } from '../controllers/auth.controller.js';
import { auth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { emailSchema, loginSchema, refreshSchema, registerSchema, resetPasswordSchema, tokenSchema } from '../validations/auth.validation.js';

export const authRouter = Router();

authRouter.post('/register', validate(registerSchema), c.register);
authRouter.post('/verifyEmail', validate(tokenSchema), c.verifyEmail);
authRouter.post('/resendVerification', validate(emailSchema), c.resendVerification);
authRouter.post('/login', validate(loginSchema), c.login);
authRouter.post('/refresh', validate(refreshSchema), c.refresh);
authRouter.post('/logout', auth, validate(refreshSchema), c.logout);
authRouter.get('/me', auth, c.me);
authRouter.post('/forgotPassword', validate(emailSchema), c.forgotPassword);
authRouter.post('/resetPassword', validate(resetPasswordSchema), c.resetPassword);
