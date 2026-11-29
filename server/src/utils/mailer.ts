import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ejs from 'ejs';
import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env.js';
import logger from '../logger/logger.js';
import type { SerializedCart } from '../types/domain.types.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const viewsDir = path.resolve(currentDir, '../../public/views');

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!env.smtpEmail || !env.smtpPass) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: env.smtpEmail,
        pass: env.smtpPass,
      },
    });
  }
  return transporter;
}

export async function sendWelcomeEmail(
  name: string,
  email: string
): Promise<void> {
  const mailer = getTransporter();
  if (!mailer) return;

  try {
    const html = await ejs.renderFile(path.join(viewsDir, 'emailNewUser.ejs'), {
      name,
      email,
    });
    await mailer.sendMail({
      from: 'KOVA Store',
      to: email,
      subject: 'Welcome to KOVA',
      html,
    });
    logger.info(`Welcome email sent to ${email}`);
  } catch (err) {
    logger.error(`Failed to send welcome email: ${String(err)}`);
  }
}

export async function sendOrderConfirmationEmail(
  cart: SerializedCart,
  orderId: string
): Promise<void> {
  const mailer = getTransporter();
  if (!mailer) return;

  try {
    const html = await ejs.renderFile(path.join(viewsDir, 'emailOrder.ejs'), {
      cart: { ...cart, _id: orderId },
    });
    await mailer.sendMail({
      from: 'KOVA Store',
      to: cart.user.email,
      subject: `Order Confirmation #${orderId}`,
      html,
    });
    logger.info(`Order confirmation email sent for order ${orderId}`);
  } catch (err) {
    logger.error(`Failed to send order email: ${String(err)}`);
  }
}
