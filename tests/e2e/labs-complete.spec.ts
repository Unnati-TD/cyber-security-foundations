import { expect, test, type Page } from '@playwright/test';

async function passQuickCheck(page: Page, correctLabels: string[]) {
  await page.getByTestId('check-my-work').click();
  for (const label of correctLabels) {
    await page.getByRole('radio', { name: new RegExp(label, 'i') }).click();
  }
  await page.getByRole('button', { name: /Check Quiz Answers/i }).click();
  await expect(page.getByText(/Lab \d+ Complete!/i)).toBeVisible();
  await page.getByRole('button', { name: /Close dialog/i }).click();
}

test('completes all 8 labs via GUI, verifies persistence, assessment, PDF, dashboard, docs & dark mode', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();

  await expect(
    page.getByRole('heading', { name: 'Cyber Security Foundations', exact: true })
  ).toBeVisible();

  // Dark mode toggle & keyboard focus sanity
  await page.getByRole('button', { name: /Switch to dark mode/i }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.getByRole('button', { name: /Switch to light mode/i }).click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);

  // LAB 01 — Who Can Read My Secret?
  await page.goto('/labs/lab-01');
  await page.getByTestId('open-file-secret.txt').click();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByTestId('switch-user-alex').click();
  await page.getByTestId('open-file-secret.txt').click();
  await expect(page.getByText(/Privacy leak detected/i)).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByTestId('switch-user-student').click();
  await page.getByTestId('props-file-secret.txt').click();
  await page.getByRole('checkbox', { name: /Group \(classmates\) Read/i }).uncheck();
  await page.getByRole('checkbox', { name: /Others \(Alex \/ guests\) Read/i }).uncheck();
  await page.getByRole('button', { name: /Save & Close/i }).click();
  // Verify terminal reflects GUI change live!
  await page.getByRole('tab', { name: /Terminal Mode/i }).click();
  await page.getByRole('button', { name: 'ls -l', exact: true }).click();
  await expect(page.getByTestId('terminal-output')).toContainText('-rw-------');
  await page.getByRole('tab', { name: /Visual Mode/i }).click();
  await page.getByTestId('switch-user-alex').click();
  await page.getByTestId('open-file-secret.txt').click();
  await expect(page.getByTestId('access-denied-banner')).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await passQuickCheck(page, [
    'Confidentiality — keeping secrets private',
    'Only the owner can read and write',
    'To verify that the fix actually blocks',
  ]);
  await expect(page.getByTestId('nav-xp')).toContainText('100 XP');

  // Verify reload persistence!
  await page.reload();
  await expect(page.getByTestId('nav-xp')).toContainText('100 XP');

  // LAB 02 — Has My File Been Changed?
  await page.goto('/labs/lab-02');
  await page.getByTestId('save-baseline-btn').click();
  await page.getByLabel('Edit balance.txt').fill('Account Balance: Rs. 50000');
  await page.getByTestId('save-balance-file').click();
  await page.getByTestId('verify-integrity-btn').click();
  await expect(page.getByTestId('integrity-failed')).toBeVisible();
  await page.getByRole('button', { name: /Restore Original File/i }).click();
  await page.getByTestId('verify-integrity-btn').click();
  await expect(page.getByTestId('integrity-verified')).toBeVisible();
  await passQuickCheck(page, [
    'The entire checksum changes completely',
    'Who specifically made the change',
    'So you have a trustworthy fingerprint',
  ]);
  await expect(page.getByTestId('nav-xp')).toContainText('200 XP');

  // LAB 03 — Why Is My Website Down?
  await page.goto('/labs/lab-03');
  await page.getByTestId('refresh-website-btn').click();
  await expect(page.getByTestId('browser-down')).toBeVisible();
  await page.getByTestId('start-nginx-btn').click();
  await page.getByTestId('refresh-website-btn').click();
  await expect(page.getByTestId('browser-up')).toBeVisible();
  await page.getByTestId('toggle-autostart-btn').click();
  await page.getByTestId('restart-server-btn').click();
  await page.waitForTimeout(800);
  await page.getByTestId('refresh-website-btn').click();
  await expect(page.getByTestId('browser-up')).toBeVisible();
  await passQuickCheck(page, [
    'Availability$',
    'starts again automatically after the server reboots',
    '200 OK',
  ]);
  await expect(page.getByTestId('nav-xp')).toContainText('300 XP');

  // LAB 04 — Spot the Security Risk
  await page.goto('/labs/lab-04');
  for (const id of [
    'sticky-note',
    'unlocked-pc',
    'unknown-usb',
    'confidential-docs',
    'server-room',
    'sharing-password',
  ]) {
    await page.getByTestId(`risk-${id}`).click();
  }
  await expect(page.getByTestId('found-counter')).toContainText('6 / 8');
  await page.getByLabel(/unlocked laptop/i).selectOption('Vulnerability');
  await page.getByLabel(/thief or malicious visitor/i).selectOption('Threat');
  await page.getByLabel(/chance and damage/i).selectOption('Risk');
  await page.getByTestId('check-tvr-matching').click();
  await passQuickCheck(page, [
    'Vulnerability \\(a weakness',
    'Do NOT plug it in',
    'Clean Desk Policy',
  ]);
  await expect(page.getByTestId('nav-xp')).toContainText('400 XP');

  // LAB 05 — Which Risk Should We Fix First?
  await page.goto('/labs/lab-05');
  const setSlider = async (label: RegExp, val: string) => {
    const el = page.getByLabel(label);
    await el.fill(val);
    await el.dispatchEvent('change');
  };
  await setSlider(/Publicly exposed customer passwords likelihood/i, '5');
  await setSlider(/Publicly exposed customer passwords impact/i, '5');
  await page.getByLabel(/Preventive action for Publicly exposed/i).selectOption('remove-rotate');

  await setSlider(/Missing database backups likelihood/i, '3');
  await setSlider(/Missing database backups impact/i, '5');
  await page.getByLabel(/Preventive action for Missing database/i).selectOption('automate-321');

  await setSlider(/Outdated antivirus.*likelihood/i, '3');
  await setSlider(/Outdated antivirus.*impact/i, '4');
  await page.getByLabel(/Preventive action for Outdated antivirus/i).selectOption('enable-updates');

  await setSlider(/Unlocked reception workstation likelihood/i, '3');
  await setSlider(/Unlocked reception workstation impact/i, '3');
  await page.getByLabel(/Preventive action for Unlocked reception/i).selectOption('auto-lock');

  await setSlider(/Nonessential lobby printer failure likelihood/i, '2');
  await setSlider(/Nonessential lobby printer failure impact/i, '2');
  await page.getByLabel(/Preventive action for Nonessential lobby/i).selectOption('queue-maintenance');

  // Reorder from scrambled [printer, unlocked, antivirus, backups, exposed] -> reverse!
  for (let i = 0; i < 4; i += 1) {
    await page.getByRole('button', { name: /Move Publicly exposed customer passwords up/i }).click();
  }
  for (let i = 0; i < 3; i += 1) {
    await page.getByRole('button', { name: /Move Missing database backups up/i }).click();
  }
  for (let i = 0; i < 2; i += 1) {
    await page.getByRole('button', { name: /Move Outdated antivirus on staff laptops up/i }).click();
  }
  await page.getByRole('button', { name: /Move Unlocked reception workstation up/i }).click();

  await passQuickCheck(page, [
    'Score 15 — High',
    'Publicly exposed customer passwords',
    'Either order is acceptable',
  ]);
  await expect(page.getByTestId('nav-xp')).toContainText('500 XP');

  // LAB 06 — Guess the Malware
  await page.goto('/labs/lab-06');
  const pairs: [string, string][] = [
    ['Infected Homework Macro', 'Virus'],
    ['Self-Spreading Lab Outbreak', 'Worm'],
    ['Fake Free Study Timer App', 'Trojan'],
    ['Locked Project Files & Demand Note', 'Ransomware'],
    ['Silent Browser & File Watcher', 'Spyware'],
    ['Nonstop Pop-Up Shopping Banners', 'Adware'],
    ['Hidden Typing Recorder', 'Keylogger'],
  ];
  for (const [title, cat] of pairs) {
    await page.getByLabel(`Choose malware category for ${title}`).selectOption(cat);
  }
  await passQuickCheck(page, [
    'spreads across networks automatically',
    'Trojan$',
    'Keylogger$',
  ]);
  await expect(page.getByTestId('nav-xp')).toContainText('600 XP');

  // LAB 07 — Can You Spot the Fake Email? (Deterministic batch: 1=phish, 2=legit, 3=phish, 4=phish, 5=legit)
  await page.goto('/labs/lab-07');
  await page.getByTestId('case-email-1').click();
  await page.getByTestId('toggle-sender-details').click();
  await page.getByRole('button', { name: '“Rs. 15,000 Instant Cashback”', exact: true }).click();
  await page.getByTestId('mark-phishing-btn').click();

  await page.getByTestId('case-email-2').click();
  await page.getByTestId('mark-legitimate-btn').click();

  await page.getByTestId('case-email-3').click();
  await page.getByRole('button', { name: /permanently deleted in 2 hours/i }).click();
  await page.getByTestId('mark-phishing-btn').click();

  await page.getByTestId('case-email-4').click();
  await page.getByRole('button', { name: /Open the attached archive/i }).click();
  await page.getByTestId('mark-phishing-btn').click();

  await page.getByTestId('case-email-5').click();
  await page.getByTestId('mark-legitimate-btn').click();

  await page.getByTestId('submit-email-report').click();
  await expect(page.getByTestId('investigation-report')).toBeVisible();
  await passQuickCheck(page, [
    'Treat it as suspicious',
    'To create panic so you stop thinking',
    'Hover over',
  ]);
  await expect(page.getByTestId('nav-xp')).toContainText('700 XP');

  // LAB 08 — Recover Your Locked Files
  await page.goto('/labs/lab-08');
  await page.getByTestId('lab08-identify').click();
  await page.getByTestId('lab08-disconnect').click();
  await page.getByTestId('lab08-report').click();
  await page.getByTestId('lab08-locate-backup').click();
  await page.getByTestId('lab08-verify-backup').click();
  await page.getByTestId('lab08-restore').click();
  await expect(page.getByTestId('lab08-verify-restored')).toBeVisible();
  await page.getByTestId('lab08-verify-restored').click();
  for (const name of ['resume.pdf', 'photo.jpg', 'project.txt', 'marksheet.pdf']) {
    await page.getByTestId(`open-recovered-${name}`).click();
    await page.getByRole('button', { name: /Close Preview/i }).click();
  }
  await passQuickCheck(page, [
    'Disconnect the device from the network',
    '3 copies of data',
    "active malware doesn't lock",
  ]);
  await expect(page.getByTestId('nav-xp')).toContainText('800 XP');

  // Student Docs portal + instructor isolation check
  await page.goto('/docs');
  await page.getByTestId('docs-search-input').fill('SHA-256');
  await expect(page.getByTestId('docs-search-results')).toContainText('Integrity');
  const instructorResp = await page.request.get('/docs/instructor-guide/assessment-answer-key');
  expect(instructorResp.status()).toBe(404);

  // Dashboard checks
  await page.goto('/dashboard');
  await expect(page.getByText('8 / 8')).toBeVisible();
  await expect(page.getByText('CIA Triad Master').first()).toBeVisible();

  // Final Assessment (untimed mode -> pass & download PDF)
  await page.goto('/assessment');
  await page.getByTestId('start-untimed-exam').click();
  await page.getByRole('checkbox', { name: /Group \(classmates\) Read/i }).uncheck();
  await page.getByRole('checkbox', { name: /Others \(Alex \/ guests\) Read/i }).uncheck();
  await page.getByTestId('assess-start-service').click();
  await page.getByTestId('assess-enable-autostart').click();
  await page.getByTestId('assess-phishing-yes').click();
  await page.getByTestId('assess-rec-disconnect').click();
  await page.getByTestId('assess-rec-report').click();
  await page.getByTestId('assess-rec-verify').click();
  await page.getByTestId('assess-rec-restore').click();
  // Quick integrity verdict check via displayed hash equality
  await page.getByTestId('assess-integrity-tampered').click();
  await page.getByTestId('submit-assessment-btn').click();
  await expect(page.getByTestId('assessment-result')).toBeVisible();

  // Verify timed mode countdown also works + retry button
  await page.getByRole('button', { name: /Retry Assessment/i }).click();
  await page.getByTestId('start-timed-exam').click();
  await expect(page.getByTestId('exam-countdown')).toBeVisible();

  // Complete a passing attempt (at least 70/100) and verify local PDF certificate download!
  await page.getByRole('checkbox', { name: /Group \(classmates\) Read/i }).uncheck();
  await page.getByRole('checkbox', { name: /Others \(Alex \/ guests\) Read/i }).uncheck();
  await page.getByTestId('assess-start-service').click();
  await page.getByTestId('assess-enable-autostart').click();
  await page.getByTestId('assess-phishing-yes').click();
  await page.getByTestId('assess-rec-disconnect').click();
  await page.getByTestId('assess-rec-report').click();
  await page.getByTestId('assess-rec-verify').click();
  await page.getByTestId('assess-rec-restore').click();
  // Inspect hash pair dynamically so randomized clean/tampered always scores +15
  const hashTexts = await page.locator('section:has-text("Detect Modified Information") span.break-all').allTextContents();
  if (hashTexts.length === 2 && hashTexts[0] === hashTexts[1]) {
    await page.getByTestId('assess-integrity-clean').click();
  } else {
    await page.getByTestId('assess-integrity-tampered').click();
  }
  await page.getByTestId('submit-assessment-btn').click();
  await expect(page.getByTestId('open-certificate-btn')).toBeVisible();
  await page.getByTestId('open-certificate-btn').click();
  await page.getByTestId('certificate-name-input').fill('Test Learner');
  await page.screenshot({ path: 'docs/assets/screenshots/certificate-dialog-desktop.png' });
  await page.screenshot({ path: 'public/screenshots/certificate-dialog-desktop.png' });
  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('download-cert-pdf-btn').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^cyber-foundations-certificate-CFL-.*\.pdf$/);

  // Reset Progress confirmation check
  await page.goto('/dashboard');
  await page.getByTestId('open-reset-progress').click();
  await page.getByTestId('confirm-reset-progress').click();
  await expect(page.getByTestId('nav-xp')).toContainText('0 XP');
});
