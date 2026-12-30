import type { Lab07State, RedFlagTag, SimulatedEmail } from '@/types/lab';

export const RED_FLAG_LABELS: Record<RedFlagTag, { label: string; description: string }> = {
  'sender-mismatch': {
    label: 'Sender mismatch',
    description: 'The display name does not match the actual email address or Reply-To header.',
  },
  'suspicious-domain': {
    label: 'Suspicious domain',
    description: 'The web domain looks misspelled, overly long, or unrelated to the real organization.',
  },
  'artificial-urgency': {
    label: 'Artificial urgency',
    description: 'Threats like "Act within 2 hours!" try to rush you into skipping careful checks.',
  },
  'unexpected-attachment': {
    label: 'Unexpected attachment',
    description: 'A surprise invoice, archive, or macro file you were not expecting.',
  },
  'sensitive-info-request': {
    label: 'Sensitive info request',
    description: 'Asking for passwords, OTPs, bank PINs, or card details via email.',
  },
  'misleading-link': {
    label: 'Misleading link',
    description: 'The button text looks trustworthy, but previewing reveals a very different URL.',
  },
  'unrealistic-reward': {
    label: 'Unrealistic reward',
    description: 'Too-good-to-be-true cashback, prizes, or instant high-salary offers.',
  },
};

export const EMAIL_POOL: SimulatedEmail[] = [
  {
    id: 'phish-cashback',
    folder: 'inbox',
    senderName: 'PayEase Rewards Team',
    senderEmail: 'bonus-claims@payease-cashback-win.example',
    replyTo: 'collect-prize@quick-payout-hub.example',
    returnPath: 'mailer@bulk-sender-99.example',
    spfStatus: 'FAIL',
    subject: 'CONGRATS! Claim Rs. 15,000 Instant Cashback Today!',
    date: '10:12 AM',
    snippet: 'You were randomly selected for Rs. 15,000 student cashback. Expires in 45 minutes!',
    bodyParagraphs: [
      'Dear Lucky Winner,',
      'Congratulations! Your mobile number won our annual Student Cashback Draw of Rs. 15,000!',
      'To release the funds before the link expires in 45 minutes, verify your banking PIN and one-time OTP on the rewards portal below.',
    ],
    suspiciousPhrases: [
      {
        id: 'cb-1',
        phrase: 'Rs. 15,000 Instant Cashback',
        flag: 'unrealistic-reward',
        explanation: 'Unexpected huge cash prizes are a classic lure.',
      },
      {
        id: 'cb-2',
        phrase: 'expires in 45 minutes',
        flag: 'artificial-urgency',
        explanation: 'Tight countdowns rush victims into skipping checks.',
      },
      {
        id: 'cb-3',
        phrase: 'verify your banking PIN and one-time OTP',
        flag: 'sensitive-info-request',
        explanation: 'No real rewards program ever asks for your PIN or OTP.',
      },
    ],
    links: [
      {
        label: 'Claim Rs. 15,000 Now',
        displayUrl: 'https://rewards.payease.example/claim',
        actualUrl: 'http://steal-otp.payease-cashback-win.example/form',
        suspicious: true,
        explanation: 'The visible text says payease.example, but the real link goes to a fake lookalike domain.',
      },
    ],
    attachments: [],
    isPhishing: true,
    expectedFlags: [
      'unrealistic-reward',
      'artificial-urgency',
      'sensitive-info-request',
      'misleading-link',
      'suspicious-domain',
    ],
    summaryExplanation:
      'Classic fake cashback phishing: combines an unrealistic reward, extreme urgency, a spoofed domain, a misleading link, and an explicit request for your PIN/OTP.',
    categoryLabel: 'Fake Cashback Reward',
  },
  {
    id: 'phish-suspension',
    folder: 'inbox',
    senderName: 'Campus Email Security',
    senderEmail: 'security-alert@campus-verify-now.example',
    replyTo: 'admin-help@external-mail-reset.example',
    returnPath: 'bounce@unknown-relay.example',
    spfStatus: 'FAIL',
    subject: 'URGENT: Account Suspended in 2 Hours — Verify Now',
    date: '09:48 AM',
    snippet: 'Your student account will be permanently deleted unless you re-enter your password.',
    bodyParagraphs: [
      'Immediate Action Required,',
      'We detected unusual logins on your student account. Your inbox and assignments will be permanently deleted in 2 hours unless you confirm your identity.',
      'Sign in immediately using the verification link below and enter your current password to stop suspension.',
    ],
    suspiciousPhrases: [
      {
        id: 'su-1',
        phrase: 'permanently deleted in 2 hours',
        flag: 'artificial-urgency',
        explanation: 'Scammers weaponize panic about losing assignments or email access.',
      },
      {
        id: 'su-2',
        phrase: 'enter your current password',
        flag: 'sensitive-info-request',
        explanation: 'Legitimate IT desks never tell you to click an email link and re-type your password.',
      },
    ],
    links: [
      {
        label: 'https://college.example/verify-account',
        displayUrl: 'https://college.example/verify-account',
        actualUrl: 'http://campus-verify-now.example/fake-login',
        suspicious: true,
        explanation: 'The real link points to campus-verify-now.example instead of the official college.example.',
      },
    ],
    attachments: [],
    isPhishing: true,
    expectedFlags: [
      'artificial-urgency',
      'sender-mismatch',
      'suspicious-domain',
      'misleading-link',
      'sensitive-info-request',
    ],
    summaryExplanation:
      'Fake account suspension phishing! Notice SPF FAIL, mismatched Reply-To domain, panic deadline, and a disguised login URL.',
    categoryLabel: 'Fake Account Suspension',
  },
  {
    id: 'phish-invoice',
    folder: 'spam',
    senderName: 'Global Billing Dept',
    senderEmail: 'accounts@billing-docs-pay.example',
    replyTo: 'support@fast-invoice-portal.example',
    returnPath: 'robot@billing-docs-pay.example',
    spfStatus: 'SOFTFAIL',
    subject: 'Overdue Invoice #INV-88421 — Rs. 24,999 Due Immediately',
    date: 'Yesterday',
    snippet: 'Please open the attached invoice archive right away to avoid late penalty fees.',
    bodyParagraphs: [
      'Hello,',
      'Your payment of Rs. 24,999 for Software Renewal #INV-88421 is overdue. Late penalty fees apply today.',
      'Open the attached archive to inspect line items and confirm your card details immediately.',
    ],
    suspiciousPhrases: [
      {
        id: 'in-1',
        phrase: 'Late penalty fees apply today',
        flag: 'artificial-urgency',
        explanation: 'Fear of surprise fees pushes people to open risky attachments.',
      },
      {
        id: 'in-2',
        phrase: 'Open the attached archive',
        flag: 'unexpected-attachment',
        explanation: 'Surprise zipped invoice files often hide malware.',
      },
    ],
    links: [],
    attachments: [
      {
        name: 'Invoice_88421.pdf.zip',
        size: '412 KB',
        type: 'Placeholder archive (safe — non-executable)',
        suspicious: true,
        explanation: 'Double extension (.pdf.zip) is a major red flag commonly used to disguise risky files.',
      },
    ],
    isPhishing: true,
    expectedFlags: ['unexpected-attachment', 'artificial-urgency', 'suspicious-domain'],
    summaryExplanation:
      'Suspicious overdue invoice scam with a double-extension attachment (.pdf.zip) and urgent penalty threat from an unknown billing domain.',
    categoryLabel: 'Suspicious Invoice',
  },
  {
    id: 'phish-delivery',
    folder: 'inbox',
    senderName: 'SwiftParcel Delivery',
    senderEmail: 'track@swiftparcel-fee-help.example',
    replyTo: 'noreply@swiftparcel-fee-help.example',
    returnPath: 'bounce@mass-sms-mail.example',
    spfStatus: 'FAIL',
    subject: 'Delivery Failed: Pay Rs. 45 Customs Hold Fee',
    date: 'Yesterday',
    snippet: 'Your parcel could not be delivered. Confirm address and card details to reschedule.',
    bodyParagraphs: [
      'Package Alert,',
      'We attempted to deliver your parcel today, but a small Rs. 45 customs fee is unpaid.',
      'If not paid tonight, your package will be returned to the warehouse. Tap below to enter your debit card.',
    ],
    suspiciousPhrases: [
      {
        id: 'dl-1',
        phrase: 'If not paid tonight',
        flag: 'artificial-urgency',
        explanation: 'Small fake fees exploit curiosity about pending packages.',
      },
      {
        id: 'dl-2',
        phrase: 'enter your debit card',
        flag: 'sensitive-info-request',
        explanation: 'Once entered, scammers steal the full card number and trigger large charges.',
      },
    ],
    links: [
      {
        label: 'Reschedule Parcel (Rs. 45)',
        displayUrl: 'https://track.swiftparcel.example',
        actualUrl: 'http://card-check.swiftparcel-fee-help.example/pay',
        suspicious: true,
        explanation: 'Lookalike hyphenated domain designed to mimic a real courier brand.',
      },
    ],
    attachments: [],
    isPhishing: true,
    expectedFlags: ['suspicious-domain', 'misleading-link', 'sensitive-info-request', 'artificial-urgency'],
    summaryExplanation:
      'Fake delivery notification! Real couriers let you check tracking directly inside their official app — never pay mystery fees via random links.',
    categoryLabel: 'Fake Delivery Notification',
  },
  {
    id: 'phish-internship',
    folder: 'inbox',
    senderName: 'HR Talent Direct',
    senderEmail: 'hiring-desk@instant-remote-interns.example',
    replyTo: 'fastoffer.hr@freemail-inbox.example',
    returnPath: 'sender@bulk-offers.example',
    spfStatus: 'FAIL',
    subject: 'Direct Offer: Rs. 85,000/mo Remote Internship — No Interview!',
    date: '2 days ago',
    snippet: 'Guaranteed selection! Just pay a refundable laptop deposit today.',
    bodyParagraphs: [
      'Dear Candidate,',
      'No interview required! You are instantly selected for a Rs. 85,000/month part-time remote internship (2 hours/day).',
      'To reserve your slot and receive your welcome laptop, open the attached registration form and send a refundable Rs. 2,500 deposit today.',
    ],
    suspiciousPhrases: [
      {
        id: 'int-1',
        phrase: 'No interview required! Rs. 85,000/month',
        flag: 'unrealistic-reward',
        explanation: 'Legitimate internships interview candidates and do not promise extreme pay for minimal hours.',
      },
      {
        id: 'int-2',
        phrase: 'send a refundable Rs. 2,500 deposit',
        flag: 'sensitive-info-request',
        explanation: 'Real employers NEVER charge applicants a deposit or registration fee.',
      },
    ],
    links: [],
    attachments: [
      {
        name: 'Offer_Letter_Form.docm',
        size: '290 KB',
        type: 'Placeholder macro doc (safe — non-executable)',
        suspicious: true,
        explanation: '.docm files can carry hidden macros. Unexpected offer-letter macros are a classic risk.',
      },
    ],
    isPhishing: true,
    expectedFlags: ['unrealistic-reward', 'unexpected-attachment', 'sender-mismatch'],
    summaryExplanation:
      'Fake internship scam preying on students: promises huge pay without an interview, asks for a deposit, and attaches a suspicious .docm file.',
    categoryLabel: 'Fake Internship Offer',
  },
  {
    id: 'phish-it-reset',
    folder: 'inbox',
    senderName: 'IT Helpdesk Admin',
    senderEmail: 'helpdesk@password-update-portal.example',
    replyTo: 'reset-bot@password-update-portal.example',
    returnPath: 'mailer@password-update-portal.example',
    spfStatus: 'FAIL',
    subject: 'Mandatory Wi-Fi Password Reset Needed Today',
    date: '2 days ago',
    snippet: 'Submit your old and new password on our quick external sheet.',
    bodyParagraphs: [
      'Hi Student,',
      'Campus Wi-Fi is upgrading tonight. To avoid losing internet access, please click below and submit your student ID and current password.',
    ],
    suspiciousPhrases: [
      {
        id: 'it-1',
        phrase: 'submit your student ID and current password',
        flag: 'sensitive-info-request',
        explanation: 'Never submit your existing password to an external reset link.',
      },
      {
        id: 'it-2',
        phrase: 'avoid losing internet access',
        flag: 'artificial-urgency',
        explanation: 'Pressures students into reacting quickly before verifying with IT.',
      },
    ],
    links: [
      {
        label: 'Update Wi-Fi Credentials',
        displayUrl: 'https://wifi.college.example',
        actualUrl: 'http://password-update-portal.example/collect',
        suspicious: true,
        explanation: 'Points to an unofficial external domain, not college.example.',
      },
    ],
    attachments: [],
    isPhishing: true,
    expectedFlags: ['sensitive-info-request', 'suspicious-domain', 'misleading-link', 'artificial-urgency'],
    summaryExplanation:
      'Spoofed IT Helpdesk password harvester asking for your current password via a misleading link.',
    categoryLabel: 'Fake IT Password Reset',
  },
  {
    id: 'phish-storage',
    folder: 'spam',
    senderName: 'CloudDrive Storage Notice',
    senderEmail: 'quota@clouddrive-alert-check.example',
    replyTo: 'quota@clouddrive-alert-check.example',
    returnPath: 'noreply@clouddrive-alert-check.example',
    spfStatus: 'SOFTFAIL',
    subject: 'Cloud Storage 99.9% Full — Files Deleted Tonight',
    date: '3 days ago',
    snippet: 'Upgrade free storage immediately or lose all photos and class projects.',
    bodyParagraphs: [
      'Warning,',
      'Your drive reached 99.9% capacity. All backed-up photos and projects will be erased at midnight unless you re-authorize your login.',
    ],
    suspiciousPhrases: [
      {
        id: 'st-1',
        phrase: 'erased at midnight',
        flag: 'artificial-urgency',
        explanation: 'Real cloud providers warn gently for weeks — they do not wipe everything overnight.',
      },
    ],
    links: [
      {
        label: 'Keep My Files Free',
        displayUrl: 'https://drive.official.example/upgrade',
        actualUrl: 'http://clouddrive-alert-check.example/login',
        suspicious: true,
        explanation: 'Destination domain does not match the official drive domain.',
      },
    ],
    attachments: [],
    isPhishing: true,
    expectedFlags: ['artificial-urgency', 'suspicious-domain', 'misleading-link'],
    summaryExplanation:
      'Fake cloud-storage scare email designed to trick you into logging into a fake credential page.',
    categoryLabel: 'Fake Storage Warning',
  },

  /* Legitimate Emails (5) */
  {
    id: 'legit-college',
    folder: 'inbox',
    senderName: 'Student Affairs Office',
    senderEmail: 'notices@college.example',
    replyTo: 'notices@college.example',
    returnPath: 'notices@college.example',
    spfStatus: 'PASS',
    subject: 'Reminder: Friday Science & Safety Fair Schedule',
    date: '10:05 AM',
    snippet: 'Doors open at 10:00 AM in the main auditorium. No sign-in or payment needed.',
    bodyParagraphs: [
      'Hello Everyone,',
      'Just a friendly reminder that our annual Science & Cyber Safety Fair takes place this Friday from 10:00 AM to 3:00 PM in the Main Auditorium.',
      'Feel free to drop by between classes. Full stall list is posted on the notice board and the official college portal.',
    ],
    suspiciousPhrases: [],
    links: [
      {
        label: 'View Event Schedule',
        displayUrl: 'https://events.college.example/safety-fair',
        actualUrl: 'https://events.college.example/safety-fair',
        suspicious: false,
        explanation: 'Matching official college.example HTTPS link.',
      },
    ],
    attachments: [],
    isPhishing: false,
    expectedFlags: [],
    summaryExplanation:
      'Legitimate college announcement! Matching official sender & Reply-To domains, SPF PASS, calm informative tone, and zero requests for secrets.',
    categoryLabel: 'Legitimate College Announcement',
  },
  {
    id: 'legit-meeting',
    folder: 'inbox',
    senderName: 'Meera Nair (Team Lead)',
    senderEmail: 'meera.nair@brightdesk.example',
    replyTo: 'meera.nair@brightdesk.example',
    returnPath: 'meera.nair@brightdesk.example',
    spfStatus: 'PASS',
    subject: 'Weekly Project Check-in — Wednesday 3:00 PM',
    date: '09:15 AM',
    snippet: 'Sharing the agenda for our regular Wednesday sync in Room B2.',
    bodyParagraphs: [
      'Hi Team,',
      'Here is our short agenda for Wednesday’s 3:00 PM check-in in Room B2:',
      '1. Demo the updated lab checklist\n2. Review student feedback notes\n3. Plan next week’s session',
      'No need to reply unless you want to add a topic.',
    ],
    suspiciousPhrases: [],
    links: [],
    attachments: [
      {
        name: 'Wednesday_Agenda.pdf',
        size: '84 KB',
        type: 'Placeholder PDF (expected meeting note)',
        suspicious: false,
        explanation: 'Normal .pdf file from a known colleague with matching domain and SPF PASS.',
      },
    ],
    isPhishing: false,
    expectedFlags: [],
    summaryExplanation:
      'Legitimate internal meeting invite! Expected sender, matching headers, SPF PASS, realistic routine agenda, and no urgent threat or password ask.',
    categoryLabel: 'Legitimate Meeting Invitation',
  },
  {
    id: 'legit-registration',
    folder: 'inbox',
    senderName: 'Course Portal Registrar',
    senderEmail: 'registrar@college.example',
    replyTo: 'registrar@college.example',
    returnPath: 'registrar@college.example',
    spfStatus: 'PASS',
    subject: 'Confirmed: Enrolled in Cyber Security Foundations',
    date: 'Yesterday',
    snippet: 'Thank you for registering! No further action is required.',
    bodyParagraphs: [
      'Hello Student,',
      'Your enrollment for Cyber Security Foundations (Batch A) is confirmed. Classes begin Monday at 9:30 AM in Lab 2.',
      'You do not need to reply or verify anything by email. Contact the front office during working hours if you have questions.',
    ],
    suspiciousPhrases: [],
    links: [
      {
        label: 'Open Course Timetable',
        displayUrl: 'https://portal.college.example/timetable',
        actualUrl: 'https://portal.college.example/timetable',
        suspicious: false,
        explanation: 'Display URL matches the real HTTPS official domain exactly.',
      },
    ],
    attachments: [],
    isPhishing: false,
    expectedFlags: [],
    summaryExplanation:
      'Legitimate course registration confirmation! Official matching domain, SPF PASS, matching link URL, and asks for zero sensitive information.',
    categoryLabel: 'Legitimate Registration Confirmation',
  },
  {
    id: 'legit-library',
    folder: 'inbox',
    senderName: 'Campus Library Desk',
    senderEmail: 'library@college.example',
    replyTo: 'library@college.example',
    returnPath: 'library@college.example',
    spfStatus: 'PASS',
    subject: 'Friendly Reminder: Book Return Due Next Monday',
    date: '2 days ago',
    snippet: 'Networking Basics (Copy #14) is due next Monday at the library counter.',
    bodyParagraphs: [
      'Hello Reader,',
      'This is a courtesy reminder that "Networking Basics" is due next Monday. You can return or renew it in person at the Library Desk.',
      'Thank you for keeping our shared books moving smoothly!',
    ],
    suspiciousPhrases: [],
    links: [],
    attachments: [],
    isPhishing: false,
    expectedFlags: [],
    summaryExplanation:
      'Legitimate library courtesy email! Clear details, polite tone, official domain, SPF PASS, and no payment or password links.',
    categoryLabel: 'Legitimate Library Reminder',
  },
  {
    id: 'legit-cafeteria',
    folder: 'inbox',
    senderName: 'Campus Facilities',
    senderEmail: 'facilities@college.example',
    replyTo: 'facilities@college.example',
    returnPath: 'facilities@college.example',
    spfStatus: 'PASS',
    subject: 'Updated Weekly Cafeteria Lunch Menu',
    date: '3 days ago',
    snippet: 'Fresh fruit bowls and vegetable pulao added for Wednesday lunch.',
    bodyParagraphs: [
      'Hi Everyone,',
      'Next week’s cafeteria menu has been posted on the hallway board. Fresh fruit bowls and veg pulao are now available on Wednesdays.',
      'Have a great week!',
    ],
    suspiciousPhrases: [],
    links: [],
    attachments: [],
    isPhishing: false,
    expectedFlags: [],
    summaryExplanation:
      'Legitimate campus update! Official matching address, SPF PASS, zero links, zero attachments, and no urgency or sensitive requests.',
    categoryLabel: 'Legitimate Campus Update',
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function drawRandomEmailIds(deterministic = false): string[] {
  const phishing = EMAIL_POOL.filter((e) => e.isPhishing);
  const legit = EMAIL_POOL.filter((e) => !e.isPhishing);
  if (deterministic) {
    return [
      'phish-cashback',
      'legit-college',
      'phish-suspension',
      'phish-invoice',
      'legit-meeting',
    ];
  }
  const picked = [...shuffle(phishing).slice(0, 3), ...shuffle(legit).slice(0, 2)];
  return shuffle(picked).map((e) => e.id);
}

export function createInitialLab07State(deterministic = false): Lab07State {
  const selectedEmailIds = drawRandomEmailIds(deterministic);
  return {
    selectedEmailIds,
    activeEmailId: selectedEmailIds[0] ?? null,
    activeFolder: 'inbox',
    starredIds: [],
    searchQuery: '',
    decisions: {},
    submitted: false,
    reportScore: null,
  };
}
