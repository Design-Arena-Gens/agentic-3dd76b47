interface MailPayload {
  to: string;
  subject: string;
  body: string;
}

export async function sendEmail(payload: MailPayload) {
  if (!payload.to) {
    return Promise.resolve();
  }
  if (process.env.NODE_ENV !== "production") {
    console.info("[mail]", payload);
  }
  return Promise.resolve();
}
