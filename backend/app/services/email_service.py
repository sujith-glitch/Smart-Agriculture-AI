"""
Secure SMTP Email Service for dispatching HTML account verification emails.
Supports Gmail SMTP (smtp.gmail.com:587) with STARTTLS encryption.
"""

import os
import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional, Dict

try:
    from dotenv import load_dotenv
    # Load backend/.env or root .env
    backend_env = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".env"))
    root_env = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".env"))
    if os.path.exists(backend_env):
        load_dotenv(backend_env)
    if os.path.exists(root_env):
        load_dotenv(root_env)
except ImportError:
    pass

logger = logging.getLogger(__name__)

class EmailService:
    @classmethod
    def is_smtp_configured(cls) -> bool:
        """
        True when real SMTP credentials (username + password) are present.
        When False, the platform runs in OFFLINE email mode: verification
        links are only written to the server logs and new accounts are
        auto-verified so farmers are never locked out.
        """
        username = os.getenv("SMTP_USERNAME", "").strip()
        password = os.getenv("SMTP_PASSWORD", "").strip()
        return bool(username and password)

    @classmethod
    def get_config(cls) -> Dict[str, str]:
        """
        Dynamically fetches current SMTP configuration from environment variables.
        """
        host = os.getenv("SMTP_HOST", "smtp.gmail.com")
        port = int(os.getenv("SMTP_PORT", "587"))
        username = os.getenv("SMTP_USERNAME", "").strip()
        password = os.getenv("SMTP_PASSWORD", "").strip()
        from_email = os.getenv("SMTP_FROM_EMAIL", username or "noreply@smartagriculture.ai").strip()
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173").rstrip("/")

        return {
            "host": host,
            "port": port,
            "username": username,
            "password": password,
            "from_email": from_email,
            "frontend_url": frontend_url
        }

    @classmethod
    def build_password_reset_html(cls, to_email: str, full_name: str, raw_token: str) -> str:
        """
        Constructs the HTML body for a password reset email.

        Args:
            to_email: Registered farmer email address
            full_name: Farmer full name
            raw_token: Cryptographically secure password reset token

        Returns:
            str: Complete HTML email content.
        """
        config = cls.get_config()
        reset_link = f"{config['frontend_url']}/reset-password?token={raw_token}"
        display_name = full_name.strip() if full_name else "Farmer"

        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{ font-family: 'Outfit', 'Inter', Arial, sans-serif; background-color: #071910; color: #f0fdf4; margin: 0; padding: 20px; }}
                .container {{ max-width: 580px; margin: 0 auto; background: #102c1e; border: 1px solid rgba(52, 211, 153, 0.3); border-radius: 16px; padding: 30px; }}
                .header {{ text-align: center; border-bottom: 1px solid rgba(255, 255, 255, 0.1); padding-bottom: 20px; margin-bottom: 20px; }}
                .logo-icon {{ font-size: 42px; display: block; margin-bottom: 10px; }}
                .title {{ font-size: 24px; font-weight: bold; color: #ffffff; margin: 0; }}
                .content {{ font-size: 16px; line-height: 1.6; color: #99f6e4; }}
                .btn-container {{ text-align: center; margin: 30px 0; }}
                .btn {{ background: linear-gradient(135deg, #10b981, #059669); color: #ffffff !important; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4); }}
                .link-text {{ font-size: 13px; color: #6ee7b7; word-break: break-all; margin-top: 15px; }}
                .expiry-notice {{ background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.3); padding: 12px; border-radius: 8px; font-size: 13px; color: #fde047; margin-top: 25px; }}
                .footer {{ text-align: center; font-size: 12px; color: #6ee7b7; margin-top: 30px; border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 15px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <span class="logo-icon">🔑</span>
                    <h1 class="title">Smart Agriculture AI Platform</h1>
                </div>
                <div class="content">
                    <p>Hello <strong>{display_name}</strong>,</p>
                    <p>We received a request to reset the password for your farmer account (<strong>{to_email}</strong>). Click the button below to choose a new password.</p>

                    <div class="btn-container">
                        <a href="{reset_link}" class="btn" target="_blank">Reset Password</a>
                    </div>

                    <p class="link-text">Or copy and paste this password reset link into your browser:<br>
                    <a href="{reset_link}" style="color: #34d399;">{reset_link}</a></p>

                    <div class="expiry-notice">
                        ⏱️ <strong>Expiry Notice:</strong> This password reset link will expire in <strong>30 minutes</strong> and can only be used once.<br><br>
                        🛡️ <strong>Security Note:</strong> If you did not request a password reset, you can safely ignore this email — your current password will remain unchanged.
                    </div>
                </div>
                <div class="footer">
                    Smart Agriculture AI Platform &copy; 2026 — Empowering Modern Smart Farming
                </div>
            </div>
        </body>
        </html>
        """

    @classmethod
    def send_password_reset_email(cls, to_email: str, full_name: str, raw_token: str) -> bool:
        """
        Constructs and dispatches an HTML password reset email via SMTP.

        Args:
            to_email: Registered farmer email address
            full_name: Farmer full name
            raw_token: Cryptographically secure password reset token

        Returns:
            bool: True if email dispatched successfully or handled safely.
        """
        config = cls.get_config()
        html_content = cls.build_password_reset_html(to_email, full_name, raw_token)

        subject = "Reset your Smart Agriculture AI Platform password"

        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = config["from_email"]
        msg["To"] = to_email

        msg.attach(MIMEText(html_content, "html"))

        # Skip actual SMTP connection if username or password is not configured (offline / testing mode)
        if not config["username"] or not config["password"]:
            logger.warning(f"[OFFLINE MODE] SMTP credentials not set in backend/.env. Simulated email to '{to_email}'. Password Reset Link requested.")
            return True

        try:
            with smtplib.SMTP(config["host"], config["port"], timeout=10) as server:
                server.ehlo()
                server.starttls()
                server.ehlo()
                server.login(config["username"], config["password"])
                server.sendmail(config["from_email"], [to_email], msg.as_string())
                logger.info(f"Successfully dispatched password reset email to {to_email}")
                return True
        except Exception as e:
            logger.error(f"Failed to send password reset email to {to_email} via SMTP: {e}")
            return False

    @classmethod
    def send_verification_email(cls, to_email: str, full_name: str, raw_token: str) -> bool:
        """
        Constructs and dispatches an HTML verification email via SMTP.
        
        Args:
            to_email: Registered farmer email address
            full_name: Farmer full name
            raw_token: Cryptographically secure verification token
            
        Returns:
            bool: True if email dispatched successfully or handled safely.
        """
        config = cls.get_config()
        verification_link = f"{config['frontend_url']}/verify-email?token={raw_token}"
        display_name = full_name.strip() if full_name else "Farmer"

        subject = "Verify your Smart Agriculture AI Platform account"

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{ font-family: 'Outfit', 'Inter', Arial, sans-serif; background-color: #071910; color: #f0fdf4; margin: 0; padding: 20px; }}
                .container {{ max-width: 580px; margin: 0 auto; background: #102c1e; border: 1px solid rgba(52, 211, 153, 0.3); border-radius: 16px; padding: 30px; }}
                .header {{ text-align: center; border-bottom: 1px solid rgba(255, 255, 255, 0.1); padding-bottom: 20px; margin-bottom: 20px; }}
                .logo-icon {{ font-size: 42px; display: block; margin-bottom: 10px; }}
                .title {{ font-size: 24px; font-weight: bold; color: #ffffff; margin: 0; }}
                .content {{ font-size: 16px; line-height: 1.6; color: #99f6e4; }}
                .btn-container {{ text-align: center; margin: 30px 0; }}
                .btn {{ background: linear-gradient(135deg, #10b981, #059669); color: #ffffff !important; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4); }}
                .link-text {{ font-size: 13px; color: #6ee7b7; word-break: break-all; margin-top: 15px; }}
                .expiry-notice {{ background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.3); padding: 12px; border-radius: 8px; font-size: 13px; color: #fde047; margin-top: 25px; }}
                .footer {{ text-align: center; font-size: 12px; color: #6ee7b7; margin-top: 30px; border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 15px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <span class="logo-icon">🌱</span>
                    <h1 class="title">Smart Agriculture AI Platform</h1>
                </div>
                <div class="content">
                    <p>Hello <strong>{display_name}</strong>,</p>
                    <p>Thank you for registering your farmer account on the <strong>Smart Agriculture AI Platform</strong>. To activate your account and start performing real-weather field analyses, please verify your email address.</p>
                    
                    <div class="btn-container">
                        <a href="{verification_link}" class="btn" target="_blank">Verify Email Address</a>
                    </div>
                    
                    <p class="link-text">Or copy and paste this verification link into your browser:<br>
                    <a href="{verification_link}" style="color: #34d399;">{verification_link}</a></p>
                    
                    <div class="expiry-notice">
                        ⏱️ <strong>Expiry Notice:</strong> This email verification link will expire in <strong>30 minutes</strong>. If you did not create an account, you can safely ignore this email.
                    </div>
                </div>
                <div class="footer">
                    Smart Agriculture AI Platform &copy; 2026 — Empowering Modern Smart Farming
                </div>
            </div>
        </body>
        </html>
        """

        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = config["from_email"]
        msg["To"] = to_email

        msg.attach(MIMEText(html_content, "html"))

        # Skip actual SMTP connection if username or password is not configured (offline / testing mode)
        if not config["username"] or not config["password"]:
            logger.warning(f"[OFFLINE MODE] SMTP credentials not set in backend/.env. Simulated email to '{to_email}'. Verification Link: {verification_link}")
            return True

        try:
            with smtplib.SMTP(config["host"], config["port"], timeout=10) as server:
                server.ehlo()
                server.starttls()
                server.ehlo()
                server.login(config["username"], config["password"])
                server.sendmail(config["from_email"], [to_email], msg.as_string())
                logger.info(f"Successfully dispatched verification email to {to_email}")
                return True
        except Exception as e:
            logger.error(f"Failed to send email to {to_email} via SMTP: {e}")
            return False
