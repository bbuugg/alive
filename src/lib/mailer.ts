import nodemailer from 'nodemailer';

// 注意：这里需要填入您的邮件服务器配置
// 建议使用环境变量来管理这些敏感信息
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.qq.com', // 例如：smtp.qq.com 或 smtp.ethereal.email
  port: Number(process.env.EMAIL_PORT) || 465,
  secure: true, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER || 'your-email@example.com',
    pass: process.env.EMAIL_PASS || 'your-password-or-auth-code',
  },
});

export async function sendCheckInReminder(to: string, name: string) {
  try {
    await transporter.sendMail({
      from: `"活着么" <${process.env.EMAIL_USER || 'your-email@example.com'}>`,
      to,
      subject: "每日签到提醒 💤",
      text: `嘿 ${name}，今天你还没签到呢！快来证明你还活着：${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #ec4899;">嘿 ${name}!</h2>
          <p>新的一天开始了，系统发现你还没有签到记录呢。</p>
          <p>快来点击下方按钮，向大家证明你今天还充满活力：</p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}" 
             style="display: inline-block; padding: 12px 24px; background: linear-gradient(to right, #ec4899, #a855f7); color: white; text-decoration: none; border-radius: 9999px; font-weight: bold;">
            立即签到
          </a>
          <p style="margin-top: 20px; font-size: 0.8em; color: #666;">（如果你已经签到过，请忽略此邮件）</p>
        </div>
      `,
    });
    console.log(`Reminder sent to ${name} (${to})`);
  } catch (error) {
    console.error(`Failed to send email to ${to}:`, error);
  }
}

export async function sendAliveStatusAlert(to: string, name: string) {
  try {
    await transporter.sendMail({
      from: `"活着么" <${process.env.EMAIL_USER || 'your-email@example.com'}>`,
      to,
      subject: "状态确认 ⚠️",
      text: `嘿 ${name}，TA已经超过 72 小时没有签到了。系统判定TA可能已经不是活着的状态。如果TA还活着，请提醒TA尽快签到：${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #ef4444;">🚨 紧急状态确认：${name}</h2>
          <p>系统检测到TA已经超过 <strong>72 小时</strong> 没有签到。</p>
          <p>根据预设规则，我们开始担心TA可能已经遭遇不幸。</p>
          <p>如果TA还活着，请<strong>立即</strong>点击下方按钮提醒TA签到：</p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}" 
             style="display: inline-block; padding: 12px 24px; background: linear-gradient(to right, #ef4444, #f97316); color: white; text-decoration: none; border-radius: 9999px; font-weight: bold; margin-top: 10px;">
            TA还能喘气
          </a>
          <p style="margin-top: 20px; font-size: 0.8em; color: #666;">（如果这是误报，由于您长时间未签到触发，请尽快登录系统解除警报。）</p>
        </div>
      `,
    });
    console.log(`Alive status alert sent to ${name} (${to})`);
  } catch (error) {
    console.error(`Failed to send alive status alert to ${to}:`, error);
  }
}

