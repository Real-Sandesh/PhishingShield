export const quizzes = [
  {
    id: 'phishing-basics',
    title: 'Phishing Basics',
    description: 'Test your understanding of what phishing is and how it works.',
    lessonId: 'intro-phishing',
    questions: [
      {
        id: 'q1',
        question: 'What is phishing primarily designed to do?',
        options: [
          'Speed up your internet connection',
          'Steal sensitive information by impersonating a trusted source',
          'Clean your computer of viruses',
          'Improve website search rankings',
        ],
        correctAnswer: 1,
        explanation:
          'Phishing is a social engineering attack where attackers impersonate trustworthy people or organizations to steal sensitive data such as passwords and credit card numbers.',
      },
      {
        id: 'q2',
        question: 'Which of the following is a common sign of a phishing email?',
        options: [
          'A message from your best friend',
          'Urgent language threatening to close your account',
          'An email you were expecting from your bank',
          'A newsletter you subscribed to',
        ],
        correctAnswer: 1,
        explanation:
          'Phishing emails often use urgent or threatening language to pressure you into acting without thinking.',
      },
      {
        id: 'q3',
        question: 'You receive an email claiming your account will be deleted unless you click a link and log in immediately. What should you do?',
        options: [
          'Click the link and log in right away',
          'Reply with your password to verify your identity',
          'Visit the official website by typing the address manually',
          'Forward the link to all your contacts',
        ],
        correctAnswer: 2,
        explanation:
          'Never log in through links in unsolicited messages. Navigate to the official website directly to check your account status.',
      },
      {
        id: 'q4',
        question: 'A fake toll notice arrives by SMS. Which channel delivered the scam?',
        options: ['Voice call', 'Text message', 'Email', 'QR code'],
        correctAnswer: 1,
        explanation: 'Phishing by text is often called smishing.',
      },
      {
        id: 'q5',
        question: 'A recorded bank agent asks you to press 1 and read out a code. Which channel is this?',
        options: ['Text message', 'Email', 'Voice call', 'QR code'],
        correctAnswer: 2,
        explanation: 'Voice phishing is also called vishing. End the call and contact the bank yourself.',
      },
      {
        id: 'q6',
        question: 'A sticker covers the payment square on a café menu. What could redirect your phone?',
        options: ['Text message', 'Voice call', 'Email', 'QR code'],
        correctAnswer: 3,
        explanation: 'A replacement QR code can point to a different destination. Check the preview and recipient.',
      },
      {
        id: 'q7',
        question: '“Someone tagged you in a secret photo.” Which feeling is the message using?',
        options: ['Curiosity', 'Fear', 'A promised reward', 'Obedience to authority'],
        correctAnswer: 0,
        explanation: 'The missing detail tempts you to click. Check notifications inside the app.',
      },
      {
        id: 'q8',
        question: '“Claim your free phone after a small fee.” What is the main lure?',
        options: ['Fear', 'A promised reward', 'Curiosity', 'Obedience to authority'],
        correctAnswer: 1,
        explanation: 'An unexpected prize can distract you from the payment request.',
      },
      {
        id: 'q9',
        question: 'A message knows your full name and class. How should you check a request for fees?',
        options: ['Trust the logo', 'Reply to the sender', 'Use an independent contact'],
        correctAnswer: 2,
        explanation: 'Personal details can be public. Use the school number you already have.',
      },
      {
        id: 'q10',
        question: 'You entered your password on a fake page. What should you do promptly?',
        options: ['Delete the message only', 'Change it on the official site', 'Wait for another warning'],
        correctAnswer: 1,
        explanation: 'Replace the exposed password anywhere you reused it and check active sessions.',
      },
    ],
  },
  {
    id: 'email-spotting',
    title: 'Spotting Suspicious Emails',
    description: 'Practice identifying red flags in phishing emails.',
    lessonId: 'suspicious-emails',
    questions: [
      {
        id: 'q1',
        question: 'What does a generic greeting like "Dear Customer" suggest?',
        options: [
          'The sender definitely knows you personally',
          'It could be a mass phishing email',
          'The email is from your bank',
          'It is always safe to click links in the email',
        ],
        correctAnswer: 1,
        explanation:
          'Legitimate companies usually address you by name. Generic greetings are common in mass phishing campaigns.',
      },
      {
        id: 'q2',
        question: 'You see an email from "support@paypa1.com". What should you suspect?',
        options: [
          'It is the official PayPal support team',
          'A spoofed sender address using character substitution',
          'A typo that does not matter',
          'An email from PayPal headquarters',
        ],
        correctAnswer: 1,
        explanation:
          'Attackers often use lookalike domains with subtle character substitutions (paypa1 vs paypal) to impersonate trusted brands.',
      },
      {
        id: 'q3',
        question: 'What is the safest action when you receive an unexpected email attachment?',
        options: [
          'Open it immediately to see what it is',
          'Delete it or verify with the sender through another channel',
          'Forward it to your entire contact list',
          'Upload it to social media',
        ],
        correctAnswer: 1,
        explanation:
          'Unexpected attachments can contain malware. Verify with the sender through a trusted channel before opening anything.',
      },
      {
        id: 'q4',
        question: 'Your inbox shows “Campus Office.” What should you expand to check the sending domain?',
        options: ['Display name', 'Full sender address', 'Subject line', 'Signature image'],
        correctAnswer: 1,
        explanation: 'Expand the sender details and compare the part after @ with a known address.',
      },
      {
        id: 'q5',
        question: 'A stranger labels their mailbox “Professor Rai.” Which part can mislead you before you open the email?',
        options: ['Full sender address', 'Subject line', 'Display name', 'Signature image'],
        correctAnswer: 2,
        explanation: 'The name shown in the inbox is separate from the sender address.',
      },
      {
        id: 'q6',
        question: 'A school email directs replies to an unfamiliar personal mailbox. What changed?',
        options: ['The attachment size', 'The date format', 'The reply destination'],
        correctAnswer: 2,
        explanation: 'A Reply-To address can route your response away from the apparent sender.',
      },
      {
        id: 'q7',
        question: 'Your school asks for suspicious emails through its reporting tool. How can you help without spreading the link?',
        options: ['Forward it to the class', 'Keep the message for reporting', 'Try the link first'],
        correctAnswer: 1,
        explanation: 'Use the reporting tool so the security team can examine the original message.',
      },
      {
        id: 'q8',
        question: 'An old invoice thread suddenly lists a new bank account. How do you verify the change?',
        options: ['Call the supplier on file', 'Pay the new account', 'Ask by replying to the same thread'],
        correctAnswer: 0,
        explanation: 'Even a real conversation can be compromised. Verify payment changes separately.',
      },
      {
        id: 'q9',
        question: 'A grade notification asks you to sign in again. Where should you check your marks?',
        options: ['Use the email button', 'Send a password by email', 'Open the school portal directly'],
        correctAnswer: 2,
        explanation: 'The portal you normally use lets you check grades without following an unexpected link.',
      },
      {
        id: 'q10',
        question: 'An unexpected spreadsheet says to enable macros to reveal a timetable. What should you do?',
        options: ['Enable editing', 'Close it and verify the source', 'Disable the warning'],
        correctAnswer: 1,
        explanation: 'Macros can run instructions. Ask the sender through a known channel before proceeding.',
      },
      {
        id: 'q11',
        question: 'An unexpected request has perfect grammar. What does that establish?',
        options: ['It gives no proof of identity', 'It proves the sender is genuine', 'It proves the email is fake'],
        correctAnswer: 0,
        explanation: 'A polished email can still contain a deceptive request.',
      },
      {
        id: 'q12',
        question: 'An email includes a scanned company seal. What does that prove about the sender?',
        options: ['It proves the sender is genuine', 'It proves the email is fake', 'It gives no proof of identity'],
        correctAnswer: 2,
        explanation: 'Pictures of seals and signatures can be copied into another message.',
      },
      {
        id: 'q13',
        question: 'An obvious scam offers an unsubscribe button. Which inbox action avoids interacting with the sender?',
        options: ['Use the unsubscribe link', 'Report as spam', 'Reply with your address'],
        correctAnswer: 1,
        explanation: 'Your mail app can flag spam without opening links in the message.',
      },
    ],
  },
  {
    id: 'fake-websites',
    title: 'Identifying Fake Websites',
    description: 'Check whether you can tell real sites from fake ones.',
    lessonId: 'fake-websites',
    questions: [
      {
        id: 'q1',
        question: 'Nepal Rastra Bank publishes its website at www.nrb.org.np. Which host matches exactly?',
        options: [
          'secure-bank-login.test',
          'www.nrb.org.np',
          'www.nrb.org.np.security-login.test',
          'login-bank-verify.test',
        ],
        correctAnswer: 1,
        explanation:
          'Only www.nrb.org.np matches. In www.nrb.org.np.security-login.test, the host ends in security-login.test.',
      },
      {
        id: 'q2',
        question: 'Does the presence of HTTPS and a padlock icon guarantee a website is safe?',
        options: [
          'Yes, always',
          'No, phishing sites can also use HTTPS',
          'Only on mobile devices',
          'Only if the site is in your bookmarks',
        ],
        correctAnswer: 1,
        explanation:
          'HTTPS encrypts the connection but does not verify the identity or intentions of the site owner.',
      },
      {
        id: 'q3',
        question: 'You received an SMS with a link to "track your package". What should you do?',
        options: [
          'Click the link and enter your delivery details',
          'Ignore it or visit the courier\'s official website directly',
          'Reply with your home address',
          'Share the link with friends',
        ],
        correctAnswer: 1,
        explanation:
          'Fake delivery notifications are a common phishing tactic. Go to the courier\'s official website by typing the address yourself.',
      },
      {
        id: 'q4',
        question: 'What is the full hostname in https://library.test.login.test/books?',
        options: ['library.test', 'library.test.login.test', 'login.test'],
        correctAnswer: 1,
        explanation: 'The hostname starts after // and ends before the next slash here.',
      },
      {
        id: 'q5',
        question: 'Which registered domain controls library.test.login.test?',
        options: ['login.test', 'library.test', 'library.test.login.test'],
        correctAnswer: 0,
        explanation: 'Read the ending. The library text is a subdomain under login.test.',
      },
      {
        id: 'q6',
        question: 'Which address matches a bookmark for https://library.test exactly at the host level?',
        options: ['library.test.login.test', 'login.test', 'library.test'],
        correctAnswer: 2,
        explanation: 'Extra labels on the right would change the destination.',
      },
      {
        id: 'q7',
        question: 'After a redirect, where can you see the current host?',
        options: ['Page banner', 'Browser address bar', 'Customer reviews'],
        correctAnswer: 1,
        explanation: 'The final address can differ from the link you first opened.',
      },
      {
        id: 'q8',
        question: 'Which page element could display a copied university logo at the top?',
        options: ['Page banner', 'Browser address bar', 'Customer reviews'],
        correctAnswer: 0,
        explanation: 'A familiar banner is easy to reproduce on another domain.',
      },
      {
        id: 'q9',
        question: 'A shop shows fifty five-star testimonials on its own page. Which evidence needs independent checking?',
        options: ['Browser address bar', 'Page banner', 'Customer reviews'],
        correctAnswer: 2,
        explanation: 'A seller controls which comments appear on its own site.',
      },
      {
        id: 'q10',
        question: 'Your browser warns that the certificate does not match the banking site. What now?',
        options: ['Continue with a second account', 'Leave the page', 'Reload until the warning disappears'],
        correctAnswer: 1,
        explanation: 'A mismatch means the browser could not confirm the expected site identity.',
      },
      {
        id: 'q11',
        question: 'A scholarship form asks for your email password. What is the safest response?',
        options: ['Leave the page', 'Continue with a second account', 'Reload until the warning disappears'],
        correctAnswer: 0,
        explanation: 'An application should not need access to your mailbox. Check with the school.',
      },
      {
        id: 'q12',
        question: 'You already saved the correct tax portal. How should you return during filing season?',
        options: ['Pick the first sponsored result', 'Trust the page colors', 'Open a saved bookmark'],
        correctAnswer: 2,
        explanation: 'A verified bookmark avoids relying on the position of an advertisement.',
      },
      {
        id: 'q13',
        question: 'You start at shop.test and arrive at shop-help.test. What changed?',
        options: ['The original host', 'A different host', 'Only a new page path'],
        correctAnswer: 1,
        explanation: 'Adding a hyphen and a word creates a different domain.',
      },
      {
        id: 'q14',
        question: 'The address changes from shop.test/cart to shop.test/pay. What changed?',
        options: ['Only a new page path', 'The original host', 'A different host'],
        correctAnswer: 0,
        explanation: 'The host stays shop.test while the path after the slash changes.',
      },
      {
        id: 'q15',
        question: 'A checkout page opens a separate payment app. Which detail should match the seller before approval?',
        options: ['The countdown timer', 'The discount percentage', 'The merchant name in the payment app'],
        correctAnswer: 2,
        explanation: 'Stop if the payment would go to an unrelated recipient.',
      },
    ],
  },
  {
    id: 'social-engineering',
    title: 'Social Engineering Attacks',
    description: 'Recognize pressure tactics and check unusual requests.',
    lessonId: 'social-engineering',
    questions: [
      {
        id: 'q1',
        question: '“I am the principal. Skip the normal checks.” What pressure is being applied?',
        options: ['Scarcity', 'Authority', 'Reciprocity', 'Social proof'],
        correctAnswer: 1,
        explanation: 'The caller uses rank to discourage questions.',
      },
      {
        id: 'q2',
        question: '“Only two seats remain. Pay now.” Which tactic is most obvious?',
        options: ['Authority', 'Reciprocity', 'Scarcity', 'Social proof'],
        correctAnswer: 2,
        explanation: 'Limited availability pushes you to decide too quickly.',
      },
      {
        id: 'q3',
        question: 'After a free favor, a stranger says you owe them a login code. Which pressure is this?',
        options: ['Authority', 'Scarcity', 'Social proof', 'Reciprocity'],
        correctAnswer: 3,
        explanation: 'A favor creates no obligation to share access.',
      },
      {
        id: 'q4',
        question: '“Everyone in your class already joined.” What influences the decision here?',
        options: ['Social proof', 'Authority', 'Scarcity', 'Reciprocity'],
        correctAnswer: 0,
        explanation: 'Claims about other people can make an unfamiliar offer seem normal.',
      },
      {
        id: 'q5',
        question: 'A visitor follows a staff member through a locked door without a badge. What is this?',
        options: ['Baiting', 'Tailgating', 'Pretexting', 'Shoulder surfing'],
        correctAnswer: 1,
        explanation: 'Each visitor should follow the building’s own entry process.',
      },
      {
        id: 'q6',
        question: 'A USB drive marked “Exam answers” is left in the hall. What tactic might this be?',
        options: ['Tailgating', 'Pretexting', 'Baiting', 'Shoulder surfing'],
        correctAnswer: 2,
        explanation: 'The tempting label encourages plugging in an unknown device.',
      },
      {
        id: 'q7',
        question: 'Someone invents a story about a survey to obtain staff records. What tactic is this?',
        options: ['Tailgating', 'Baiting', 'Shoulder surfing', 'Pretexting'],
        correctAnswer: 3,
        explanation: 'An invented reason makes an unusual request sound legitimate.',
      },
      {
        id: 'q8',
        question: 'A person watches you enter a PIN at a ticket machine. What is happening?',
        options: ['Shoulder surfing', 'Tailgating', 'Baiting', 'Pretexting'],
        correctAnswer: 0,
        explanation: 'Cover the keypad and give others space when they enter a PIN.',
      },
      {
        id: 'q9',
        question: 'A new number claims to be your sibling asking for emergency money. How can you verify it?',
        options: ['Use the number in the request', 'Ask for a profile photo', 'Call a saved number'],
        correctAnswer: 2,
        explanation: 'Reach your relative through a channel you knew before the request.',
      },
      {
        id: 'q10',
        question: 'A familiar voice asks you to send money secretly. What independent check helps?',
        options: ['Use the number in the request', 'Call a saved number', 'Ask for a profile photo'],
        correctAnswer: 1,
        explanation: 'A familiar voice alone cannot establish who placed the call.',
      },
      {
        id: 'q11',
        question: 'Your supervisor appears to request gift cards without a purchase order. What should you do?',
        options: ['Follow the approval process', 'Make one exception', 'Share a colleague’s login'],
        correctAnswer: 0,
        explanation: 'Normal spending checks also apply to urgent requests.',
      },
      {
        id: 'q12',
        question: 'A contractor needs access but has no authorization. What protects both of you?',
        options: ['Make one exception', 'Share a colleague’s login', 'Follow the approval process'],
        correctAnswer: 2,
        explanation: 'An approved access request establishes who needs access and why.',
      },
      {
        id: 'q13',
        question: 'You shared an internal contact list with an impostor. What is the next step?',
        options: ['Hide the mistake', 'Tell the security contact promptly', 'Post the details publicly'],
        correctAnswer: 1,
        explanation: 'An early report helps the team warn people who may be targeted.',
      },
    ],
  },
  {
    id: 'password-safety',
    title: 'Password Safety',
    description: 'Practice protecting passwords, second factors and recovery codes.',
    lessonId: 'password-safety',
    questions: [
      {
        id: 'q1',
        question: 'You need a password for a new school portal. Which choice limits damage if another site leaks passwords?',
        options: ['Your name and birth year', 'A unique generated password', 'Your email password with a 1 added'],
        correctAnswer: 1,
        explanation: 'An unrelated password keeps a leak at one service from directly exposing another.',
      },
      {
        id: 'q2',
        question: 'Where can you keep many different passwords in a protected vault?',
        options: ['Password manager', 'Public class document', 'Message to a friend'],
        correctAnswer: 0,
        explanation: 'A password manager stores account secrets behind a vault lock.',
      },
      {
        id: 'q3',
        question: 'A game and your email share a password. The game reports a leak. What should you do?',
        options: ['Change only the leaked account', 'Keep the same password on both', 'Change both accounts to different passwords'],
        correctAnswer: 2,
        explanation: 'Treat every copy of a leaked password as exposed.',
      },
      {
        id: 'q4',
        question: 'Which factor does a physical security key represent?',
        options: ['Something you know', 'Something you have', 'Something you are'],
        correctAnswer: 1,
        explanation: 'The key checks possession of a device.',
      },
      {
        id: 'q5',
        question: 'Which factor does a fingerprint check use?',
        options: ['Something you are', 'Something you know', 'Something you have'],
        correctAnswer: 0,
        explanation: 'A fingerprint is a biometric characteristic.',
      },
      {
        id: 'q6',
        question: 'Which factor is a memorized passphrase?',
        options: ['Something you have', 'Something you are', 'Something you know'],
        correctAnswer: 2,
        explanation: 'A password and a PIN both rely on knowledge.',
      },
      {
        id: 'q7',
        question: 'Which sign-in combines two different kinds of factors?',
        options: ['A password entered twice', 'A password plus a security key', 'Two security questions'],
        correctAnswer: 1,
        explanation: 'This pairs knowledge of a secret with possession of a key.',
      },
      {
        id: 'q8',
        question: 'A sign-in approval appears while you are offline studying. How should you respond?',
        options: ['Deny it and check account activity', 'Approve the prompt', 'Approve to stop the alerts'],
        correctAnswer: 0,
        explanation: 'Only approve sign-ins you started yourself.',
      },
      {
        id: 'q9',
        question: 'Where should you keep backup codes in case you lose your phone?',
        options: ['Only on the phone being replaced', 'Inside a public profile', 'In a secure place separate from the phone'],
        correctAnswer: 2,
        explanation: 'A separate protected copy can help you recover access without the lost device.',
      },
      {
        id: 'q10',
        question: 'You forgot your password. Which recovery route should you choose?',
        options: ['Send the old password to support', 'Use the official recovery page', 'Buy a reset from a stranger'],
        correctAnswer: 1,
        explanation: 'Open the service directly and follow its account recovery process.',
      },
    ],
  },
  {
    id: 'otp-digital-wallet',
    title: 'OTP and Digital Wallet Scams',
    description: 'Check payment requests, one-time codes and wallet activity.',
    lessonId: 'otp-digital-wallet',
    questions: [
      {
        id: 'q1',
        question: 'What does OTP mean in a wallet sign-in?',
        options: ['A permanent wallet number', 'A one-time password', 'A receipt number'],
        correctAnswer: 1,
        explanation: 'The code is intended for one verification and usually expires quickly.',
      },
      {
        id: 'q2',
        question: 'A code message says “Create a new password.” Which action would it authorize?',
        options: ['Password reset', 'Sign-in', 'Money transfer'],
        correctAnswer: 0,
        explanation: 'Read the stated purpose. A caller promising a refund cannot change it.',
      },
      {
        id: 'q3',
        question: 'A message says “Confirm sending NPR 2,000.” Which action is pending?',
        options: ['Sign-in', 'Password reset', 'Money transfer'],
        correctAnswer: 2,
        explanation: 'Sending money reduces your balance even if someone calls it a prize.',
      },
      {
        id: 'q4',
        question: 'Your wallet asks to approve access on a new device. What is being requested?',
        options: ['Money transfer', 'Sign-in', 'Password reset'],
        correctAnswer: 1,
        explanation: 'Approving device access may let someone enter your account.',
      },
      {
        id: 'q5',
        question: 'A buyer shows a payment screenshot. How do you confirm you received the money?',
        options: ['Check your own transaction history', 'Trust the buyer’s screenshot', 'Rely on a forwarded SMS'],
        correctAnswer: 0,
        explanation: 'Check for a completed credit in your own wallet before handing over goods.',
      },
      {
        id: 'q6',
        question: 'A shop QR code displays an unfamiliar personal name. What should you do first?',
        options: ['Pay and ask later', 'Send a larger amount', 'Stop and confirm the recipient'],
        correctAnswer: 2,
        explanation: 'Ask the merchant to confirm the exact payee before authorizing payment.',
      },
      {
        id: 'q7',
        question: 'Your bill is NPR 350 but the payment screen says NPR 3,500. Which check catches this?',
        options: ['The color of the QR code', 'The amount and currency', 'The phone model'],
        correctAnswer: 1,
        explanation: 'An extra zero can change a payment tenfold.',
      },
      {
        id: 'q8',
        question: 'You requested a wallet login code. Where does it belong?',
        options: ['Enter it only in the flow you started', 'Read it to the caller', 'Post it in support chat'],
        correctAnswer: 0,
        explanation: 'Use the official app after checking the code matches your action.',
      },
      {
        id: 'q9',
        question: 'A caller wants to watch your wallet screen while fixing a failed payment. What is safest?',
        options: ['Start screen sharing', 'Install the caller’s support app', 'End the call and contact official support'],
        correctAnswer: 2,
        explanation: 'Screen sharing can expose codes, balances and account details.',
      },
      {
        id: 'q10',
        question: 'A stranger says you must approve a debit to receive cashback. What should you do?',
        options: ['Approve the payment request', 'Decline the request', 'Send your wallet PIN'],
        correctAnswer: 1,
        explanation: 'A debit authorizes money to leave your account.',
      },
      {
        id: 'q11',
        question: 'An unauthorized transfer appears in your history. What is the first response?',
        options: ['Contact the wallet provider immediately', 'Wait until next month', 'Pay a recovery agent online'],
        correctAnswer: 0,
        explanation: 'Report it through official support and keep the transaction reference.',
      },
      {
        id: 'q12',
        question: 'Your app froze after you tapped Pay. How can you avoid a duplicate charge?',
        options: ['Pay twice immediately', 'Share your code with the seller', 'Check the original payment status'],
        correctAnswer: 2,
        explanation: 'A payment may still be processing. Check its status before retrying.',
      },
    ],
  },
  {
    id: 'safe-browsing',
    title: 'Safe Browsing Practices',
    description: 'Choose safer settings for browsers, extensions and shared devices.',
    lessonId: 'safe-browsing',
    questions: [
      {
        id: 'q1',
        question: 'A pop-up claims your browser is outdated. Where should you check for updates?',
        options: ['A flashing download ad', 'Browser settings', 'A file in a chat group'],
        correctAnswer: 1,
        explanation: 'Use the built-in updater or your device’s official app store.',
      },
      {
        id: 'q2',
        question: 'A recipe page asks for microphone access before showing ingredients. What should you do?',
        options: ['Decline the permission', 'Allow all requests', 'Turn off permission prompts'],
        correctAnswer: 0,
        explanation: 'Reading a recipe does not require recording sound.',
      },
      {
        id: 'q3',
        question: 'A site sends unwanted alerts after you close its tab. Which permission should you review?',
        options: ['Camera', 'Location', 'Notifications'],
        correctAnswer: 2,
        explanation: 'Revoke that site’s notification permission in browser settings.',
      },
      {
        id: 'q4',
        question: 'A map knows your position after you granted access. Which permission did it use?',
        options: ['Camera', 'Location', 'Notifications'],
        correctAnswer: 1,
        explanation: 'Location access can be limited or removed for individual sites.',
      },
      {
        id: 'q5',
        question: 'You checked email on a shared library computer. What should you do before leaving?',
        options: ['Sign out and close the browser', 'Just minimize the window', 'Leave the inbox open'],
        correctAnswer: 0,
        explanation: 'Signing out helps prevent the next user from accessing your session.',
      },
      {
        id: 'q6',
        question: 'After all private windows close, what does private browsing normally avoid saving?',
        options: ['Your identity on every website', 'All downloaded files', 'Local browsing history'],
        correctAnswer: 2,
        explanation: 'Private browsing limits local history. Downloads can remain on the device.',
      },
      {
        id: 'q7',
        question: 'Two airport networks have almost identical names. You need to check a bank balance. What is safest?',
        options: ['Join the strongest open network', 'Use a trusted mobile connection', 'Pick the most familiar network name'],
        correctAnswer: 1,
        explanation: 'Mobile data avoids guessing which wireless network is genuine.',
      },
      {
        id: 'q8',
        question: 'A calculator extension wants to read data on every website. What should you check?',
        options: ['Review its permissions and publisher', 'Rely on the icon', 'Install every recommended add-on'],
        correctAnswer: 0,
        explanation: 'Broad access is hard to justify for a simple calculator.',
      },
      {
        id: 'q9',
        question: 'A webpage sounds an alarm and demands a support call. What should you do first?',
        options: ['Call the number in the alert', 'Pay to remove the warning', 'Close the tab'],
        correctAnswer: 2,
        explanation: 'A website can imitate a system warning. Check security through device settings.',
      },
      {
        id: 'q10',
        question: 'You no longer use a shopping add-on with access to every page. How can you reduce access?',
        options: ['Keep all old extensions active', 'Remove unused extensions', 'Disable browser updates'],
        correctAnswer: 1,
        explanation: 'Removing unused add-ons also removes their browser permissions.',
      },
    ],
  },
  {
    id: 'suspicious-links',
    title: 'Recognizing Suspicious Links',
    description: 'Read web addresses and spot misleading destinations.',
    lessonId: 'suspicious-links',
    questions: [
      {
        id: 'q1',
        question: 'In https://portal.test/fees?year=2, what is portal.test?',
        options: ['Scheme', 'Hostname', 'Path', 'Query string'],
        correctAnswer: 1,
        explanation: 'The hostname identifies the server name the browser will contact.',
      },
      {
        id: 'q2',
        question: 'In https://portal.test/fees?year=2, which part is /fees?',
        options: ['Scheme', 'Hostname', 'Path', 'Query string'],
        correctAnswer: 2,
        explanation: 'The path identifies a resource within the site.',
      },
      {
        id: 'q3',
        question: 'In https://portal.test/fees?year=2, what is year=2?',
        options: ['Scheme', 'Hostname', 'Path', 'Query string'],
        correctAnswer: 3,
        explanation: 'Parameters after the question mark can carry information to the site.',
      },
      {
        id: 'q4',
        question: 'Which part of https://portal.test identifies how the browser connects?',
        options: ['Scheme', 'Hostname', 'Path', 'Query string'],
        correctAnswer: 0,
        explanation: 'The scheme appears before the colon. Here it is https.',
      },
      {
        id: 'q5',
        question: 'A link labeled portal.test previews https://other.test/portal.test. Which host opens first?',
        options: ['other.test', 'portal.test', 'help.portal.test'],
        correctAnswer: 0,
        explanation: 'The visible label and path can both differ from the actual host.',
      },
      {
        id: 'q6',
        question: 'What is the full host in https://help.portal.test/contact?',
        options: ['portal.test', 'other.test', 'help.portal.test'],
        correctAnswer: 2,
        explanation: 'Include the help subdomain when reading the full hostname.',
      },
      {
        id: 'q7',
        question: 'Which host receives the first request for https://portal.test/?next=other.test?',
        options: ['other.test', 'portal.test', 'help.portal.test'],
        correctAnswer: 1,
        explanation: 'A query value can suggest a later destination, but the first host is portal.test.',
      },
      {
        id: 'q8',
        question: 'Compare schoo1.test with school.test. What replaced the final letter of school?',
        options: ['The digit 1', 'An extra hyphen', 'A different ending'],
        correctAnswer: 0,
        explanation: 'A number can resemble a lowercase letter in some fonts.',
      },
      {
        id: 'q9',
        question: 'Compare student-portal.test with studentportal.test. What changed?',
        options: ['The digit 1', 'A different ending', 'An extra hyphen'],
        correctAnswer: 2,
        explanation: 'Even one punctuation mark can distinguish two domains.',
      },
      {
        id: 'q10',
        question: 'An unexpected text contains a shortened URL. What can you conclude from its short form alone?',
        options: ['The link must be harmless', 'The final destination is hidden', 'The sender has been verified'],
        correctAnswer: 1,
        explanation: 'A shortened link can redirect elsewhere. Use the official site to check the claim.',
      },
      {
        id: 'q11',
        question: 'On a desktop, how can you inspect a button’s target before opening it?',
        options: ['Hover without clicking', 'Double-click the link', 'Forward it to friends'],
        correctAnswer: 0,
        explanation: 'Many browsers show a link preview near the bottom when the pointer rests on it.',
      },
      {
        id: 'q12',
        question: 'You want help checking a password reset link. What protects your account?',
        options: ['Post the entire URL publicly', 'Send it to a group for testing', 'Keep the full reset link private'],
        correctAnswer: 2,
        explanation: 'A reset link may contain a secret that grants access. Request a new one directly if unsure.',
      },
    ],
  },
  {
    "id": "qr-nepal-check",
    "lessonId": "qr-nepal",
    "title": "QR payments in Nepal",
    "description": "Check a shop payment and spot a fake refund request.",
    "questions": [
      {
        "id": "q1",
        "question": "The shop QR shows a different name. What comes first?",
        "correctAnswer": 1,
        "options": [
          "Pay twice",
          "Confirm with the cashier",
          "Trust the sticker"
        ],
        "explanation": "A sticker alone cannot verify the payee."
      },
      {
        "id": "q2",
        "question": "A refund prompt says Send. What should you do?",
        "correctAnswer": 0,
        "options": [
          "Cancel the transfer",
          "Approve it",
          "Share a PIN"
        ],
        "explanation": "Sending funds is different from receiving a refund."
      },
      {
        "id": "q3",
        "question": "Where can a seller check a payment?",
        "correctAnswer": 2,
        "options": [
          "Buyer screenshot",
          "Forwarded SMS",
          "Their own transaction history"
        ],
        "explanation": "Check for the credit in your own app before releasing goods."
      },
      {
        "id": "q4",
        "question": "A second QR sticker covers the printed code at a tea shop. What should you do?",
        "correctAnswer": 1,
        "options": [
          "Use whichever code scans faster",
          "Ask staff for a verified payment method",
          "Trust the newer sticker"
        ],
        "explanation": "Someone may have covered the original code. Verify the destination before paying."
      },
      {
        "id": "q5",
        "question": "Your bill is NPR 480 but the payment screen shows NPR 4,800. What matters most?",
        "correctAnswer": 0,
        "options": [
          "Stop and correct the amount before approval",
          "Pay now and request a refund later",
          "Approve if the shop name matches"
        ],
        "explanation": "The payee and the amount both need to match your purchase."
      },
      {
        "id": "q6",
        "question": "A menu QR opens a wallet sign-in form. What is the safer response?",
        "correctAnswer": 2,
        "options": [
          "Enter your wallet password",
          "Try a second wallet account",
          "Close the form and ask for the menu"
        ],
        "explanation": "A menu should not require your wallet credentials. A QR can lead to a fake login page."
      },
      {
        "id": "q7",
        "question": "A caller asks for your OTP to reverse a QR payment. What do you do?",
        "correctAnswer": 1,
        "options": [
          "Read the code if the caller knows the amount",
          "End the call and contact support through the app",
          "Send a screenshot of the OTP"
        ],
        "explanation": "Knowing the transaction amount does not prove the caller works for your provider."
      },
      {
        "id": "q8",
        "question": "Your wallet says Pending and the merchant asks you to scan again. What comes first?",
        "correctAnswer": 0,
        "options": [
          "Check the original transaction with your provider",
          "Pay the full amount again",
          "Delete the pending notification"
        ],
        "explanation": "The first transfer might still complete. A second payment could charge you twice."
      },
      {
        "id": "q9",
        "question": "A prize message asks you to scan a code to claim cashback. How can you check the offer?",
        "correctAnswer": 2,
        "options": [
          "Call the number printed beside the code",
          "Trust the logo in the message",
          "Open the wallet yourself and check its offers"
        ],
        "explanation": "An independently opened app gives you a way to verify the offer outside the message."
      },
      {
        "id": "q10",
        "question": "Which detail is most useful when asking support about a disputed payment?",
        "correctAnswer": 1,
        "options": [
          "Your login password",
          "The transaction reference and time",
          "The next OTP you receive"
        ],
        "explanation": "A reference helps support locate the payment without exposing your sign-in secrets."
      },
      {
        "id": "q11",
        "question": "A payment QR opens a website with a padlock icon. What can you conclude?",
        "correctAnswer": 0,
        "options": [
          "The connection is encrypted but the operator still needs verification",
          "The shop owns the website",
          "Every payment is refundable"
        ],
        "explanation": "An encrypted connection can also lead to a dishonest website."
      },
      {
        "id": "q12",
        "question": "A supposed support agent wants to watch your screen while you pay. What is the risk?",
        "correctAnswer": 2,
        "options": [
          "Only the QR image can be seen",
          "Screen sharing automatically hides notifications",
          "Private codes and account details may be exposed"
        ],
        "explanation": "Decline unexpected screen-sharing requests during financial transactions."
      },
      {
        "id": "q13",
        "question": "You sent money to an unfamiliar recipient by mistake. What should you do promptly?",
        "correctAnswer": 1,
        "options": [
          "Pay a stranger who promises recovery",
          "Contact your provider through a verified channel and save the receipt",
          "Erase the payment record"
        ],
        "explanation": "Report the transfer quickly. A promise to recover money for an upfront fee can be another scam."
      },
      {
        "id": "q14",
        "question": "A shop receives a screenshot for NPR 2,000 but its app shows a credit of NPR 200. Which amount should the shop rely on?",
        "correctAnswer": 0,
        "options": [
          "The amount confirmed in the shop’s own account",
          "The larger amount on the screenshot",
          "The amount the buyer reads aloud"
        ],
        "explanation": "Match the incoming transaction, time and amount before handing over goods."
      },
      {
        "id": "q15",
        "question": "A QR code asks you to install an unfamiliar app to finish paying. What is a safer alternative?",
        "correctAnswer": 2,
        "options": [
          "Install the file linked on the page",
          "Disable the phone’s security warning",
          "Use your existing trusted payment app or another payment method"
        ],
        "explanation": "Unexpected software downloads can put your device and payment accounts at risk."
      }
    ]
  },
  {
    "id": "jobs-nepal-check",
    "lessonId": "jobs-nepal",
    "title": "Foreign employment offers in Nepal",
    "description": "Verify a recruiter before paying or sharing documents.",
    "questions": [
      {
        "id": "q1",
        "question": "A recruiter demands payment in ten minutes. Your first step?",
        "correctAnswer": 2,
        "options": [
          "Send a small deposit",
          "Forward your ID",
          "Pause and verify independently"
        ],
        "explanation": "Deadlines can pressure you into skipping checks."
      },
      {
        "id": "q2",
        "question": "What helps verify a job offer?",
        "correctAnswer": 0,
        "options": [
          "Call an independently verified office number",
          "Count logo colours",
          "Ask the same chat account"
        ],
        "explanation": "A second channel helps check who made the offer."
      },
      {
        "id": "q3",
        "question": "What should you keep when reporting suspected job fraud?",
        "correctAnswer": 1,
        "options": [
          "Only the logo",
          "Messages and payment receipts",
          "Your wallet PIN"
        ],
        "explanation": "Messages and receipts document what happened."
      },
      {
        "id": "q4",
        "question": "A real agency appears in an official directory. What still needs checking?",
        "correctAnswer": 2,
        "options": [
          "Whether its logo is colourful",
          "Whether the chat group has many members",
          "Whether the agency authorized this recruiter and vacancy"
        ],
        "explanation": "A scammer can borrow the name of a real agency. Ask its office about the specific vacancy."
      },
      {
        "id": "q5",
        "question": "An offer letter lists a different employer from the advertisement. What should you do?",
        "correctAnswer": 1,
        "options": [
          "Assume they are the same company",
          "Request a written explanation and verify both names",
          "Sign before asking about the difference"
        ],
        "explanation": "Check who will actually employ you before committing."
      },
      {
        "id": "q6",
        "question": "A recruiter asks for a passport photo in a public group chat. How should you respond?",
        "correctAnswer": 0,
        "options": [
          "Verify the need and request an official private submission channel",
          "Post it briefly and then delete it",
          "Share it with every group administrator"
        ],
        "explanation": "Other members can copy a document before you remove it."
      },
      {
        "id": "q7",
        "question": "An agent offers a guaranteed visa for an extra payment to a personal wallet. What is the warning sign?",
        "correctAnswer": 2,
        "options": [
          "The use of Nepali in the message",
          "A daytime phone call",
          "An unverified payment tied to a guaranteed outcome"
        ],
        "explanation": "Ask the verified agency for the purpose, recipient and documentation of any charge."
      },
      {
        "id": "q8",
        "question": "A job website looks familiar but its domain has one extra letter. What should you do?",
        "correctAnswer": 1,
        "options": [
          "Rely on the familiar page design",
          "Find the official site independently before signing in",
          "Use the emailed link in a private tab"
        ],
        "explanation": "A private tab cannot make a lookalike domain trustworthy."
      },
      {
        "id": "q9",
        "question": "Your contract shows a lower salary than the voice message promised. What is the safest next step?",
        "correctAnswer": 0,
        "options": [
          "Resolve the difference in writing before signing",
          "Rely on the voice message alone",
          "Sign and discuss it after travelling"
        ],
        "explanation": "Compare written pay, duties and deductions with the original offer."
      },
      {
        "id": "q10",
        "question": "A chat account says your application will fail unless you share a banking OTP. What should you do?",
        "correctAnswer": 2,
        "options": [
          "Share it before it expires",
          "Forward the entire bank message",
          "Refuse and verify the request through official channels"
        ],
        "explanation": "A banking code can authorize account access or a payment. Keep it private."
      },
      {
        "id": "q11",
        "question": "A friend forwards a vacancy from a large social media group. How much does that confirm?",
        "correctAnswer": 1,
        "options": [
          "The employer approved the post",
          "Only that your friend received the post",
          "The advertised pay is guaranteed"
        ],
        "explanation": "A trusted friend can unknowingly forward an unverified offer."
      },
      {
        "id": "q12",
        "question": "An interview invitation includes an unfamiliar installation file. What is a safer way to join?",
        "correctAnswer": 0,
        "options": [
          "Confirm the platform and get it from its official source",
          "Run the attachment first",
          "Turn off device protection to install it"
        ],
        "explanation": "Confirm the meeting separately before installing software or granting permissions."
      },
      {
        "id": "q13",
        "question": "A recruiter insists you must not discuss the offer with anyone. Why pause?",
        "correctAnswer": 2,
        "options": [
          "It proves the position is exclusive",
          "It means the interview is complete",
          "Secrecy can prevent independent checks"
        ],
        "explanation": "Pressure to avoid a second opinion can isolate you from useful advice."
      },
      {
        "id": "q14",
        "question": "You paid a suspicious recruitment deposit yesterday. Who should you contact about the transfer first?",
        "correctAnswer": 1,
        "options": [
          "An unknown person offering paid recovery",
          "Your bank or wallet through its official support channel",
          "Only the recruiter who requested it"
        ],
        "explanation": "Report the transaction promptly and keep the reference number, receipt and messages."
      },
      {
        "id": "q15",
        "question": "A supposed employer pays you for a small online task and then asks for a deposit to unlock more jobs. What does the first payment prove?",
        "correctAnswer": 0,
        "options": [
          "Only that one payment arrived",
          "Future deposits are protected",
          "The employer has been verified"
        ],
        "explanation": "A small payout can build trust before a larger request. Do not deposit money to unlock tasks."
      }
    ]
  },
];
