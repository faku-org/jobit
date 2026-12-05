import type { Messages } from './es.ts'

/** Parcial a propósito: lo que falta cae al español (`translate`). */
export const en: Partial<Messages> = {
  'island.tagline': 'Job offers in Uruguay',
  'island.news': 'News',
  'island.help': 'Help',
  'island.preferences': 'Preferences',

  'menu.theme': 'Theme',
  'menu.language': 'Language',
  'menu.settings': 'Settings',
  'menu.settingsHint': 'Scale, accessibility and more',
  'menu.soon': 'soon',

  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'theme.system': 'System',

  'settings.title': 'Settings',
  'settings.tab.profile': 'Profile',
  'settings.subsections': 'Profile sections',
  'settings.profile.basics': 'Profile',
  'settings.profile.cv': 'CV',
  'settings.profile.cvData': 'Details',
  'settings.profile.cvRole': 'Role',
  'settings.profile.cvExtra': 'Extras',
  'settings.profile.search': 'Search',
  'settings.profile.sources': 'Sources',
  'settings.profile.test': 'Self-assessment',
  'settings.profile.account': 'Account',
  'settings.profile.agents': 'Agents',
  'settings.profile.privacy': 'Privacy',
  'settings.profile.devices': 'Devices',
  'settings.privacyNote':
    'Nothing you write here leaves your browser unless you turn on account sync.',

  'settings.privacy.zdr.label':
    'ZDR mode: nothing optional leaves this browser',
  'settings.privacy.zdr.hint':
    'Turns off and locks the switches below. Search, your profile and the offers keep working the same: only the optional part stops travelling. Leaving the mode brings back what you had chosen.',
  'settings.privacy.zdr.locked':
    'The switches are locked while ZDR mode is on.',
  'settings.privacy.stats.label': 'Anonymous usage statistics',
  'settings.privacy.stats.hint':
    'Once a day, your education level and how many degrees, courses, saved jobs and applications you have. While you browse, the role you are looking for, the filters you use and which offers got an “Apply” from you. No name, no identifier and none of the text you type.',
  'settings.privacy.stats.sends':
    'Sent in a batch, with the day and never the time.',
  'settings.privacy.stats.loses':
    'If you turn it off, JobIt stops knowing which roles get searched and which never show up: neither the summary nor the events go out.',
  'settings.privacy.sync.label': 'Sync across browsers and devices',
  'settings.privacy.sync.hint':
    'Carries saved jobs, applications, preferences, sources and profile: through your account (the server stores an opaque JSON) or between devices linked with a QR code (the server only stores an encrypted blob it cannot read).',
  'settings.privacy.sync.sends':
    'While on, this browser reads and writes to your account and to linked devices.',
  'settings.privacy.sync.loses':
    'If you turn it off, this browser reads and writes nothing, neither to your account nor to linked devices, and no new devices can be linked. What is already stored there is deleted from Account and sync or from Devices.',
  'settings.privacy.feeds.label': 'Read your own feeds',
  'settings.privacy.feeds.hint':
    'The feeds you added are requested by this browser straight from their server: that server sees someone from your connection asked for them.',
  'settings.privacy.feeds.sends':
    'Requested when the board opens, never through the JobIt API.',
  'settings.privacy.feeds.loses':
    'If you turn it off, the feeds stay saved but their offers stop showing up on the board.',
  'settings.privacy.ranking.label': 'Sort the list with your profile',
  'settings.privacy.ranking.hint':
    'To put what suits you first, the query carries your education level, your years of experience and the salary you want. It travels without an account and without an identifier.',
  'settings.privacy.ranking.sends':
    'Your education level, years and salary target travel.',
  'settings.privacy.ranking.loses':
    'If you turn it off, the list sorts by date instead of fit. Nothing else about the search changes.',
  'settings.privacy.showPayload': 'See exactly what is sent',
  'settings.privacy.syncBlocked':
    'Privacy turns it off in this browser: turn it on in Settings → Privacy.',
  'settings.privacy.policy': 'Privacy policy',
  'settings.privacy.terms': 'Terms of service',
  'settings.lead': 'Your profile, how you search and how the app looks.',
  'settings.sections': 'Settings sections',
  'settings.tab.appearance': 'Appearance',
  'settings.tab.language': 'Language',
  'settings.tab.accessibility': 'Accessibility',
  'settings.profile.title': 'Profile and settings',
  'settings.profile.hint':
    'Your profile, your CV, what you are looking for, sources, your account and privacy.',
  'settings.language.hint':
    'The interface language. Offers are shown in the language they were published in.',
  'settings.language.group': 'Interface',
  'settings.theme.title': 'Theme',
  'settings.theme.hint': 'Light or dark, or whatever your device uses.',
  'settings.theme.group': 'Look',
  'settings.scale.title': 'Scale',
  'settings.scale.hint':
    'Makes text bigger or smaller, and everything sized by it: buttons, cards and spacing.',
  'settings.scale.group': 'Size',
  'settings.a11y.hint':
    'They add to what your operating system already asks for, never remove it.',
  'settings.a11y.motion': 'Reduce motion',
  'settings.a11y.motionHint':
    'No animations or transitions: changes appear at once.',
  'settings.a11y.contrast': 'High contrast',
  'settings.a11y.contrastHint':
    'Stronger text, borders and links, in both light and dark themes.',
  'settings.a11y.links': 'Underline links',
  'settings.a11y.linksHint':
    'Every link is underlined, not only those in a paragraph.',
  'skills.label': 'Skills',
  'skills.placeholder': 'Search: Excel, English, React, customer service…',
  'skills.hint':
    'The ones from your CV and courses come preloaded: remove any that do not fit. They let each offer tell you what it asks for that you already have. They stay in this browser.',
  'recommend.why': 'Why we recommend it',
  'recommend.missing': 'What you are missing',
  'recommend.cardLabel': 'Why it is for you',
  'duration.month': '1 month',
  'duration.months': '{n} months',
  'duration.year': '1 year',
  'duration.years': '{n} years',
  'duration.label': 'Duration: {duration}',
  'duration.ends': 'Ends in {date} if you start today',
  'duration.range': 'Would end between {from} and {to}',
  'map.label': 'Map of the workplace',
  'map.zoomIn': 'Zoom in',
  'map.zoomOut': 'Zoom out',

  /* Interfaz: el resto del CV, el perfil y el onboarding. */
  'selftest.time.measured': 'About {min} min (average of {n} people)',
  'selftest.time.estimated': 'About {min} min, approximate',
  'selftest.intro.lead':
    '{count} statements. {time}. You rate how much each one describes you, and at the end you see five traits with a plain-language reading and the board categories that tend to fit.',
  'selftest.entry.title': 'Work self-assessment test',
  'selftest.entry.lead':
    '{count} statements. {time}. Answers stay in this browser and are not uploaded anywhere.',
  'onboarding.welcome.title': 'Welcome to JobIt',
  'onboarding.welcome.lead':
    'We gather the job offers in Uruguay in one place, from every field and every job site, with and without experience.',
  'onboarding.welcome.privacyLead': 'What you do here',
  'onboarding.welcome.privacyStrong': 'is not uploaded to any cloud',
  'onboarding.welcome.privacyRest':
    '. Searching for jobs requires no account or password: everything stays saved in this browser and companies see none of it. Account asks for only one thing, publishing a service, and it is so you can edit it later.',
  'onboarding.welcome.zdr': 'ZDR mode from the start',
  'onboarding.welcome.zdrHint':
    'Leaves everything optional off and locked: no statistics, no sync and no profile data in the query. Change it anytime in Settings → Privacy.',
  'onboarding.welcome.cta': 'Got it, continue',
  'onboarding.setup.title': 'Set up your list',
  'onboarding.setup.lead':
    'A minute of questions and the list comes out sorted for you the first time. If you have your CV at hand, we read it and skip half of the questions.',
  'onboarding.setup.promise1':
    'No answer is required: you can skip and finish later.',
  'onboarding.setup.promise2':
    'Nothing is discarded for not matching: what fits you goes up and the rest goes down.',
  'onboarding.setup.promise3':
    'Everything can be changed anytime from Preferences.',
  'onboarding.setup.cvTitle': 'Upload your CV and we fill this in for you',
  'onboarding.setup.answerMyself': 'I prefer to answer myself',
  'onboarding.setup.skip': 'See offers without setting up',
  'onboarding.waiting': 'Loading the current fields and areas…',
  'onboarding.studies.title': 'What did you study?',
  'onboarding.studies.hint':
    'It helps lower offers that ask for more than you have and raise the ones that fit you.',
  'onboarding.studies.level': 'Education level',
  'onboarding.studies.degrees': 'Degrees',
  'onboarding.studies.degreesPlaceholder':
    'Search your degree: high school, UTU, bachelor degree…',
  'onboarding.skills.title': 'And what can you do?',
  'onboarding.skills.hint':
    'Courses, certifications and licences count as much as a degree in many listings.',
  'onboarding.skills.courses': 'Courses and certifications',
  'onboarding.skills.coursesPlaceholder':
    'Search: English, Excel, driving licence, first aid…',
  'onboarding.skills.noExperience':
    'Great: offers marked “no experience” will be placed at the top.',
  'onboarding.profile.title': 'Your profile',
  'onboarding.profile.hint':
    'Optional. Name, area, languages and the job you want; you can change them later under Details and Role.',
  'onboarding.areas.title': 'What would you like to work in?',
  'onboarding.areas.hint':
    'Tap once to prioritize a field, again to hide it completely.',
  'onboarding.areas.detected': 'We detected experience in these areas',
  'onboarding.areas.stanceHint':
    'Choose the ones you are interested in. Hidden ones will not appear in the list again.',
  'onboarding.areas.group': 'Fields',
  'onboarding.order.title': 'Which do you prefer?',
  'onboarding.order.hint':
    'The first one weighs more than the second, and so on.',
  'onboarding.order.empty':
    'Choose more than one field to be able to sort them.',
  'onboarding.order.group': 'Your order of preference',
  'onboarding.where.title': 'Where can you work?',
  'onboarding.where.hint':
    'The area sorts the list; only what you hide is left out.',
  'onboarding.where.detected': 'Your department and its neighbors',
  'onboarding.where.stanceHint':
    'Prioritize your department and remove the ones far from you.',
  'onboarding.where.group': 'Area',
  'onboarding.pay.title': 'How much do you need to earn?',
  'onboarding.pay.hint':
    'Offers below that drop down, and offers without a published salary you can keep or remove.',
  'onboarding.shape.title': 'How do you want to work?',
  'onboarding.shape.hint': 'The last thing before the summary.',
  'onboarding.shape.modes': 'Work mode',
  'onboarding.shape.jobTypes': 'Schedule',
  'onboarding.shape.levels': 'Position level',
  'onboarding.mode.onsite': 'On-site',
  'onboarding.mode.remote': 'Remote',
  'onboarding.mode.hybrid': 'Hybrid',
  'onboarding.jobType.full': 'Full time',
  'onboarding.jobType.part': 'Part time',
  'onboarding.jobType.internship': 'Internship',
  'onboarding.level.entry': 'Junior',
  'onboarding.level.mid': 'Mid-level',
  'onboarding.level.senior': 'Senior',
  'onboarding.education.none': 'No formal education',
  'onboarding.education.primary': 'Primary school',
  'onboarding.education.secondaryBasic': 'Lower secondary',
  'onboarding.education.secondary': 'High school',
  'onboarding.education.technical': 'Technical or tertiary',
  'onboarding.education.university': 'University',
  'onboarding.education.postgrad': 'Postgraduate',
  'onboarding.test.title': 'Self-assessment test ({min} min)',
  'onboarding.test.hint':
    'Improves your recommendations. You can do it now or later.',
  'onboarding.test.body':
    '{count} statements. {time}. Your answers tune your recommendations.',
  'onboarding.test.done':
    'You already took the self-assessment test. Its results already sort your recommendations.',
  'onboarding.test.now': 'Take it now',
  'onboarding.test.later': 'Later',
  'onboarding.devices.title': 'Bring your data from another device',
  'onboarding.devices.hint':
    'Optional. If you already use JobIt on another device, link them with a QR code or a short code. No account, no email.',
  'onboarding.devices.later':
    'You can skip it: it stays in Settings → Devices for whenever you want.',
  'onboarding.summary.title': 'This is how your list will look',
  'onboarding.summary.hint':
    'Check it is what you wanted. You can change it anytime from Preferences.',
  'onboarding.summary.empty':
    'You did not enter anything, so you will see all offers sorted by date. You can complete it anytime from Preferences.',
  'onboarding.summary.first': 'First, offers in {areas}.',
  'onboarding.summary.near': 'Near {zones}.',
  'onboarding.summary.salary': 'Aiming at $ {amount} or more per month.',
  'onboarding.summary.education': 'Matching what a {level} level asks for.',
  'onboarding.summary.noExperience':
    'Prioritizing those that do not ask for experience.',
  'onboarding.summary.hiddenOne': 'And without the field or area you removed.',
  'onboarding.summary.hiddenMany':
    'And without the {n} fields and areas you removed.',
  'onboarding.done.answered': 'Done, your list is ready',
  'onboarding.done.empty': 'Done, on to the offers',
  'onboarding.done.allOffers':
    'You will see all offers, from newest to oldest.',
  'onboarding.step.counter': 'Step {index} of {total}',
  'onboarding.step.skip': 'Skip',
  'onboarding.step.back': 'Back',
  'onboarding.step.next': 'Next',
  'onboarding.step.seeMine': 'See my offers',
  'onboarding.step.seeOffers': 'See offers',
  'onboarding.step.more': 'Keep scrolling, there is more',
  'onboarding.cv.missed':
    'Nothing useful came out of the file, so we go on with the questions. You can try another file again from Profile.',
  'onboarding.cv.answered':
    'Your CV already answered {questions}, so we skipped them. What it loaded stays editable in Profile and Preferences.',
  'onboarding.cv.one': 'one question',
  'onboarding.cv.many': '{n} questions',
  'onboarding.perfil.name': 'Your name',
  'onboarding.perfil.nameHint':
    'How you sign a job application. You can leave it empty.',
  'onboarding.perfil.department': 'Department',
  'onboarding.perfil.city': 'City or neighborhood',
  'onboarding.perfil.cityHint':
    'Neighborhood or city. Do not put your address.',
  'onboarding.perfil.role': 'Job you are looking for',
  'onboarding.perfil.roleHint': 'With this the board filters by title.',
  'onboarding.perfil.rolePlaceholder': 'Cashier, developer, driver…',
  'onboarding.perfil.languages': 'Languages',
  'priority.up': 'Move {label} up',
  'priority.down': 'Move {label} down',
  'priority.remove': 'Remove {label}',
  'salary.title': 'Expected salary',
  'salary.min': 'Minimum salary',
  'salary.max': 'Maximum salary',
  'salary.noCap': 'no cap',
  'salary.to': 'to',
  'salary.includeUnknown':
    'Include offers without a published salary (most of them).',
  'experience.title': 'Years of experience',
  'experience.none': 'None',
  'experience.one': '1 year',
  'experience.years': '{n} years',
  'experience.max': '{n} or more',
  'languages.remove': 'Remove {name}',
  'languages.level': 'Level of {name}',
  'languages.full': 'You already added {max} languages, which is the maximum.',
  'languages.other': 'Other language',
  'languages.add': 'Add',
  'language.level.basic': 'Basic',
  'language.level.intermediate': 'Intermediate',
  'language.level.advanced': 'Advanced',
  'language.level.native': 'Native',
  'links.add': 'Add',
  'links.error.duplicate': 'That link is already added.',
  'links.error.url':
    'That link does not look like a web address. Example: github.com/your-username',
  'links.error.username':
    'That username is not valid. Use letters, numbers, dot, hyphen or underscore.',
  'links.full': 'You already added {max} links, which is the maximum.',
  'links.kind.other': 'Other',
  'links.kind.portfolio': 'Portfolio or website',
  'links.link': 'Link',
  'links.linkPlaceholder': 'Paste the full link',
  'links.more': 'More',
  'links.moreNetworks': 'More networks',
  'links.network': 'Network',
  'links.remove': 'Remove {label} {link}',
  'links.user': 'Username',
  'links.usernamePlaceholder': 'your-username',
  'combobox.max': 'You reached the maximum of {max}',
  'stance.wanted': 'You want it: tap to hide it',
  'stance.hidden': 'Hidden: tap to show it again',
  'stance.neutral': 'Tap to prioritize it',
  'stance.others': 'The others',
  'mcp.tool.search': 'Search filtered and paginated offers.',
  'mcp.tool.job': 'A full offer, with its description.',
  'mcp.tool.market': 'The board summary.',
  'mcp.tool.filters': 'Fields, departments and sources.',
  'mcp.intro':
    'Connect your agent to JobIt through MCP so it can search offers, see a full listing or get the market summary without opening the search.',
  'mcp.oneClick': 'Connect in one click',
  'mcp.addTo': 'Add to {client}',
  'mcp.copied': 'Copied',
  'mcp.copy': 'Copy',
  'mcp.copyUrl': 'Copy URL',
  'mcp.copyConfig': 'Copy the configuration',
  'mcp.copyCommand': 'Copy the command',
  'mcp.claudeNote':
    'Claude has no install link: tapping “Claude” copies the URL and opens Connector settings. There, choose “Add custom connector” and paste it.',
  'mcp.claudeCode': 'For Claude Code, a command in the terminal.',
  'mcp.manual': 'Manual setup',
  'mcp.byUrl': 'Connect by URL',
  'mcp.byUrlHint':
    'Paste this into the MCP server settings of your client (Claude, Cursor, …) and restart it. No need to clone anything.',
  'mcp.local': 'Run it on your machine',
  'mcp.localHint':
    'For those who prefer the local server over stdio. Requires Bun and the cloned repo; adjust the path. It points to this same API.',
  'mcp.tools': 'What it can do',
  'mcp.readOnly':
    'Read only: the agent writes nothing and does not touch what is saved in this browser.',
  'mcp.github': 'See the MCP server on GitHub',

  /* CV: lectura y revisión en el onboarding y en Perfil. */
  'cv.title': 'Import your CV',
  'cv.explainBefore': 'I read the file',
  'cv.explainHere': 'in this browser',
  'cv.explainAfter':
    ' and look for your degrees, courses and years of experience{extra}. It is not uploaded anywhere. Your LinkedIn profile works too: open it, “More” → “Save as PDF”, and upload that file.',
  'cv.extraLinks': ', languages and links',
  'cv.pick': 'Choose a file (PDF or text)',
  'cv.addToProfile': 'Add to my profile',
  'cv.notLeft': 'The file does not leave your browser',
  'cv.found': 'I found {n} things',
  'cv.none': 'I found nothing from the list',
  'cv.discard': 'Discard the reading',
  'cv.tapHint':
    'Tap to remove what does not apply, or “Something is wrong” to fix it here. It is added to your profile, it does not replace it.',
  'cv.fixDone': 'Done',
  'cv.fixOpen': 'Something is wrong',
  'cv.fixAria.open': 'Done with {title}',
  'cv.fixAria.closed': 'Something is wrong with {title}',
  'cv.corrected': '· corrected',
  'cv.fixNote': 'What you leave here is what gets added to your profile.',
  'cv.beat.uploading': 'Uploading file…',
  'cv.beat.analyzing': 'Analyzing CV…',
  'cv.beat.answered': 'CV analyzed',
  'cv.error.scanned':
    'Almost no text could be read. If the PDF is a scanned photo, export it again as a text PDF.',
  'cv.error.nothing':
    'The file was read but no degrees or courses from the list were recognized. You can add them by hand.',
  'cv.error.open': 'The file could not be opened. Try a text PDF or a .txt.',
  'cv.error.size':
    'The file is over 8 MB. Try the CV alone, without attachments.',
  'cv.group.place': 'Location',
  'cv.group.education': 'Education level',
  'cv.group.degrees': 'Degrees',
  'cv.group.courses': 'Courses and certifications',
  'cv.group.experience': 'Years of experience',
  'cv.group.languages': 'Languages',
  'cv.group.links': 'Web and networks',
  'cv.group.categories': 'Suggested fields',
  'cv.degreesPlaceholder':
    'Search your degree: high school, UTU, bachelor degree…',
  'cv.coursesPlaceholder': 'Search: English, Excel, licence, first aid…',
  'cv.noExperience': 'No experience',
  'changelog.title': 'JobIt news',
  'changelog.lead': 'What changed in each version and where to try it.',
  'changelog.where': 'Where to try it',
  'changelog.try': 'Try it',
  'changelog.new': 'New',
  'deviceSync.hint':
    'Move your data from your computer to your phone with a QR code or a short code. No account, no email.',
  'deviceSync.blockedOff':
    'Sync is turned off in Privacy: this browser sends and fetches nothing.',
  'deviceSync.blockedZdr':
    'ZDR mode keeps sync off and locked. Turn it off in Privacy to link devices.',
  'deviceSync.blocked':
    "This browser's privacy settings don't allow syncing right now.",
  'deviceSync.linked.title': 'This browser is linked',
  'deviceSync.linked.body':
    'What you save, dismiss and apply to travels encrypted between your devices. The key lives only on them: the server stores a blob it cannot read.',
  'deviceSync.linked.dormant':
    "Linked, paused: privacy doesn't allow sending anything now. It resumes by itself once you allow it again.",
  'deviceSync.show.title': 'My data is on this device',
  'deviceSync.show.hint':
    'Show a code and a QR; on the other device, scan the QR or type the code.',
  'deviceSync.show.action': 'Show code and QR',
  'deviceSync.show.another': 'Link another device',
  'deviceSync.code.label': 'Code',
  'deviceSync.code.expires': 'Expires in {time}',
  'deviceSync.code.qrLabel': 'QR code to link another device',
  'deviceSync.code.warning':
    'It works once and expires in 5 minutes. Show it with the other device in hand: anyone who sees it can use it.',
  'deviceSync.code.cancel': 'Cancel',
  'deviceSync.enter.title': 'I want to bring data from another device',
  'deviceSync.enter.hint':
    "Scan the QR with your phone's camera or type the 8-character code.",
  'deviceSync.enter.label': 'Link code',
  'deviceSync.enter.action': 'Link',
  'deviceSync.unlink.action': 'Unlink this browser',
  'deviceSync.unlink.hint':
    "Deletes this browser's key and the encrypted copy on the server. Your data here is not touched.",
  'deviceSync.unlink.hintBlocked':
    "With sync off, only this browser's key is deleted. The encrypted copy on the server is left alone: it can't be read without the key and expires by itself after 90 days unused.",
  'deviceSync.notice.joined':
    'Done: this browser is linked and is bringing in your data.',
  'deviceSync.notice.claimed':
    'Done: another device linked and now shares your data.',
  'deviceSync.notice.expired':
    'The code expired. Generate another one to link.',
  'deviceSync.error.format':
    'The code has 8 letters and numbers, for example ABCD-EFGH.',
  'deviceSync.error.claim':
    "The code doesn't exist, has expired or was already used. Check it or generate another one.",
  'deviceSync.error.network': "Couldn't connect. Try again.",
  'deviceSync.error.unreadable':
    "What's on the server couldn't be decrypted with this browser's key. Nothing was applied.",

  'changelog.unseen': 'Something new',
  'changelog.agent.title': 'Take it to your agent',
  'changelog.agent.lead':
    'The same JobIt search inside Claude, Cursor or VS Code: over MCP and without an account.',

  'changelog.v0390.title': 'Link your phone with a QR code',
  'changelog.v0390.summary':
    'In Settings → Devices your computer shows a QR code and a short code; your phone scans or types it and both share what you saved, your applications and your profile. No account, no email, and also an optional step at the start.',
  'changelog.v0390.note':
    'The browser derives the key from the code and encrypts everything before sending: the server stores a blob it cannot read, the code works once and expires in 5 minutes. It counts as sync in Privacy: with ZDR it stays off and locked.',
  'changelog.v0390.check':
    'Open Devices, show the code and check that the QR and the countdown appear; with ZDR on, that it is locked.',

  'changelog.v0300.title': 'Your data, switch by switch',
  'changelog.v0300.summary':
    'Settings → Privacy now shows everything optional that leaves your browser, with one switch per category and what you lose by turning it off. Plus a ZDR mode that turns it all off and locks it, also offered on the way in.',
  'changelog.v0300.note':
    'The decision lives in a single module and every send asks it first: statistics, sync, your own feeds and the profile in the query. A switched-off send never makes the request.',
  'changelog.v0300.check':
    'Open Privacy, turn on ZDR mode and see what happens to the switches.',

  'changelog.v0291.title': 'The tab says JobIt',
  'changelog.v0291.summary':
    'With the app open, the browser tab no longer carries the long title: it says JobIt. The pages people share and search engines index keep the descriptive title.',
  'changelog.v0291.note':
    'The long title stays on the pages the API serves, which are the ones a crawler reads; the app shell is only for whoever is already inside.',
  'changelog.v0291.check':
    'Look at the browser tab: it says JobIt and fits whole.',
  'changelog.v0290.title': 'The changelog, right here',
  'changelog.v0290.summary':
    'Every JobIt version is listed with what it brings and where to try it. Whatever landed after your last visit is marked, and you can connect an agent from here too.',
  'changelog.v0290.note':
    'Entries are typed data: the repo check requires the package.json version to have its own and every destination to exist.',
  'changelog.v0290.check':
    'You are here. In development, pick an earlier version and hit “Try it”.',

  'changelog.v0270.title': 'JobIt on the iPhone',
  'changelog.v0270.summary':
    "Installed as a web app it respects the iPhone's notch and edges. Onboarding now builds your profile and offers the test, links load from your handle and the MCP server is added in one click.",
  'changelog.v0270.note':
    'Every HTML carries viewport-fit=cover and the bar and content respect the safe area; onboarding and CV import moved into the dictionary.',
  'changelog.v0270.check':
    'Open Settings → Agents and try “Add to Cursor” or copy the server URL.',

  'changelog.v0280.title': 'Every offer knows where it is',
  'changelog.v0280.summary':
    'Offer locations are resolved with Google Places or Serper, by company or by address: the area comes from the notice and not from free text.',
  'changelog.v0280.note':
    "The key lives on the server and the worker keeps what it resolved so it doesn't ask twice.",
  'changelog.v0280.check':
    'Filter Offers by area and watch how the offers sort.',

  'changelog.v0240.title': 'Readable description and the fit at a glance',
  'changelog.v0240.summary':
    'The offer page and modal format the description and add “Where you fit”, comparing the offer with your profile without leaving the page.',
  'changelog.v0240.note':
    "The fit island is built from Vite's manifest; without it the page still renders, just without the island.",
  'changelog.v0240.check':
    'Open an offer with your profile filled in and look at the fit block.',

  'changelog.v0230.title':
    'Where you work, how long it lasts and which laws apply',
  'changelog.v0230.summary':
    'Address and hours come out of the offer text, the place links to OpenStreetMap, the role shows its duration and cited laws link to their text at IMPO.',
  'changelog.v0230.note':
    "Laws without a year stay unlinked: IMPO's address needs the year.",
  'changelog.v0230.check':
    'Open an offer with an address and look at “Where you work”.',

  'changelog.v0220.title': 'The offer page reads like a page',
  'changelog.v0220.summary':
    "Header with company, place and date; the board's chips; salary and closing highlighted; requirements in their own box and the apply button pinned at the bottom.",
  'changelog.v0220.note':
    'The landing page also got lighter in the PageSpeed audit.',
  'changelog.v0220.check': 'Open any offer from Offers.',
}
