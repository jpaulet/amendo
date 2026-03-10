import nodemailer from 'nodemailer'

// Creates transport from env vars — works with any SMTP provider
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.resend.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || 'resend',
    pass: process.env.SMTP_PASSWORD || '',
  },
})

const FROM = process.env.MAIL_FROM || 'Democracy Project <noreply@democracyproject.org>'
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

// Email templates
export async function sendVerificationEmail(to: string, token: string, name?: string) {
  const url = `${BASE_URL}/verify-email?token=${token}`
  await sendMail({
    to,
    subject: 'Verify your email — Democracy Project',
    html: emailTemplate({
      title: 'Verify your email',
      greeting: name ? `Hi ${name},` : 'Hi,',
      body: `Welcome to Democracy Project. Please verify your email address to start participating in the democratic process.`,
      ctaText: 'Verify Email',
      ctaUrl: url,
      footer: 'If you didn\'t create an account, you can safely ignore this email.',
    }),
  })
}

export async function sendPasswordResetEmail(to: string, token: string, name?: string) {
  const url = `${BASE_URL}/reset-password?token=${token}`
  await sendMail({
    to,
    subject: 'Reset your password — Democracy Project',
    html: emailTemplate({
      title: 'Reset your password',
      greeting: name ? `Hi ${name},` : 'Hi,',
      body: 'You requested a password reset. Click the button below to choose a new password. This link expires in 1 hour.',
      ctaText: 'Reset Password',
      ctaUrl: url,
      footer: 'If you didn\'t request this, you can safely ignore this email.',
    }),
  })
}

export async function sendWelcomeEmail(to: string, name: string) {
  await sendMail({
    to,
    subject: 'Welcome to Democracy Project',
    html: emailTemplate({
      title: 'Welcome to Democracy Project',
      greeting: `Hi ${name},`,
      body: 'Your account is verified and ready. You can now propose constitutional amendments, join discussions, and vote on the laws that shape your life.\n\nEvery voice matters. Every vote counts equally.',
      ctaText: 'Start Participating',
      ctaUrl: `${BASE_URL}/proposals`,
      footer: 'You\'re receiving this because you signed up for Democracy Project.',
    }),
  })
}

export async function sendProposalStatusEmail(to: string, name: string, proposalTitle: string, newStatus: string, proposalId: string) {
  await sendMail({
    to,
    subject: `Your proposal status changed — ${proposalTitle}`,
    html: emailTemplate({
      title: 'Proposal Update',
      greeting: `Hi ${name},`,
      body: `Your proposal "${proposalTitle}" has been updated to: <strong>${newStatus}</strong>.`,
      ctaText: 'View Proposal',
      ctaUrl: `${BASE_URL}/proposal/${proposalId}`,
      footer: 'You\'re receiving this because you authored this proposal.',
    }),
  })
}

export async function sendVoteReceivedEmail(to: string, name: string, proposalTitle: string, proposalId: string, totalVotes: number) {
  await sendMail({
    to,
    subject: `New vote on your proposal — ${proposalTitle}`,
    html: emailTemplate({
      title: 'New Vote Received',
      greeting: `Hi ${name},`,
      body: `Your proposal "${proposalTitle}" just received a new vote. It now has <strong>${totalVotes}</strong> total votes.`,
      ctaText: 'View Proposal',
      ctaUrl: `${BASE_URL}/proposal/${proposalId}`,
      footer: 'You\'re receiving this because you authored this proposal.',
    }),
  })
}

export async function sendSeasonNotificationEmail(to: string, name: string, seasonName: string, type: 'start' | 'end' | 'incorporation') {
  const messages = {
    start: { subject: `New season started — ${seasonName}`, body: `A new governance season "${seasonName}" has begun. Proposals are now open for submission and voting.`, cta: 'Browse Proposals' },
    end: { subject: `Season ending soon — ${seasonName}`, body: `The current season "${seasonName}" is ending soon. Make sure to cast your votes before the deadline.`, cta: 'Cast Your Votes' },
    incorporation: { subject: `Incorporation period — ${seasonName}`, body: `The incorporation period for "${seasonName}" has begun. Approved proposals are being incorporated into the living constitution.`, cta: 'View Constitution' },
  }
  const msg = messages[type]
  await sendMail({
    to,
    subject: msg.subject,
    html: emailTemplate({
      title: msg.subject,
      greeting: `Hi ${name},`,
      body: msg.body,
      ctaText: msg.cta,
      ctaUrl: `${BASE_URL}/${type === 'incorporation' ? 'constitution' : 'proposals'}`,
      footer: 'You\'re receiving this because you have season notifications enabled.',
    }),
  })
}

export async function sendAchievementEmail(to: string, name: string, achievementName: string, xpEarned: number) {
  await sendMail({
    to,
    subject: `Achievement unlocked — ${achievementName}`,
    html: emailTemplate({
      title: 'Achievement Unlocked!',
      greeting: `Congratulations ${name},`,
      body: `You've earned the "<strong>${achievementName}</strong>" achievement and gained <strong>${xpEarned} XP</strong>!`,
      ctaText: 'View Your Profile',
      ctaUrl: `${BASE_URL}/dashboard`,
      footer: 'You\'re receiving this because you have achievement notifications enabled.',
    }),
  })
}

// Core send function
async function sendMail({ to, subject, html }: { to: string; subject: string; html: string }) {
  if (!process.env.SMTP_PASSWORD) {
    console.log(`[Mail] Would send to ${to}: ${subject}`)
    console.log(`[Mail] Set SMTP_PASSWORD to enable real email delivery`)
    return
  }

  try {
    await transporter.sendMail({ from: FROM, to, subject, html })
    console.log(`[Mail] Sent to ${to}: ${subject}`)
  } catch (error) {
    console.error(`[Mail] Failed to send to ${to}:`, error)
    throw error
  }
}

// Shared HTML email template — institutional, clean design
function emailTemplate({ title, greeting, body, ctaText, ctaUrl, footer }: {
  title: string; greeting: string; body: string; ctaText: string; ctaUrl: string; footer: string
}) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title></head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:40px 20px">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #e4e4e7">
<!-- Header -->
<tr><td style="background:#18181b;padding:24px 32px">
<table width="100%"><tr>
<td><span style="color:#ffffff;font-weight:700;font-size:16px">Democracy Project</span></td>
<td align="right"><span style="color:#a1a1aa;font-size:11px;font-family:monospace;text-transform:uppercase;letter-spacing:0.1em">${title}</span></td>
</tr></table>
</td></tr>
<!-- Body -->
<tr><td style="padding:32px">
<p style="margin:0 0 8px;font-size:15px;font-weight:600;color:#18181b">${greeting}</p>
<p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#3f3f46">${body.replace(/\n/g, '<br>')}</p>
<a href="${ctaUrl}" style="display:inline-block;padding:12px 28px;background:#18181b;color:#ffffff;text-decoration:none;border-radius:6px;font-size:14px;font-weight:600">${ctaText}</a>
</td></tr>
<!-- Footer -->
<tr><td style="padding:20px 32px;border-top:1px solid #e4e4e7">
<p style="margin:0;font-size:12px;color:#a1a1aa;line-height:1.5">${footer}</p>
<p style="margin:8px 0 0;font-size:11px;color:#d4d4d8;font-family:monospace">Change the world, law by law.</p>
</td></tr>
</table>
</td></tr>
</table>
</body></html>`
}

export { sendMail, emailTemplate }
