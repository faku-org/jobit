import type { Messages } from './es.ts'

/** Parcial a propósito: lo que falta cae al español (`translate`). */
export const en: Partial<Messages> = {
  'island.tagline': 'Job offers in Uruguay',
  'island.news': 'News',
  'island.help': 'Help',
  'island.filters': 'Filters',
  'island.preferences': 'Preferences',
  'island.menu': 'Menu',
  'island.menuLabel': 'Menu: preferences, news and help',
  'island.beta': 'JobIt is in beta: what you see may change.',
  'island.publish': 'Hiring? Post for free',

  'menu.theme': 'Theme',
  'menu.language': 'Language',
  'menu.pages': 'Pages',
  'menu.more': 'More',
  'menu.settings': 'Settings',
  'menu.settingsHint': 'Scale, accessibility and more',
  'menu.newsHint': "What fits you and what's coming up",
  'menu.helpHint': 'How to search, shortcuts and what each section does',
  'menu.business': 'Entrepreneurs',
  'menu.businessHint': 'Taxes, dollar and pay by field',
  'menu.beta': 'Beta',
  'menu.feedback': 'Send feedback',
  'menu.feedbackHint': 'Problems, ideas or comments',
  'menu.install': 'Install JobIt',
  'menu.installHint': 'It stays as an app, with its own icon.',
  'menu.installDone': 'Done, JobIt is installed.',
  'menu.soon': 'soon',

  'header.nav': 'Main navigation',
  'header.search': 'Search jobs',
  'header.companies': 'Companies',
  'header.publish': 'Post a job',
  'header.home': 'JobIt — Search jobs',
  'header.count': '{offers} today',
  'header.viewPage': 'View my page',
  'a11y.skip': 'Skip to content',

  'footer.promise':
    "Uruguay's job board for people looking for their first job.",
  'footer.zeroData':
    'Searching for work leaves nothing on the server: no IP, no history, no account.',
  'footer.credit': '© {year} JobIt · a WeFaber product',
  'footer.col.search': 'Find work',
  'footer.search.offers': 'Search jobs',
  'footer.search.where': 'Where to look for work',
  'footer.search.market': 'Market',
  'footer.search.news': 'News',
  'footer.col.companies': 'Companies',
  'footer.companies.directory': 'Directory',
  'footer.companies.publish': 'Post a job',
  'footer.companies.business': 'Start a business',
  'footer.companies.panel': 'Open the panel',
  'footer.companies.services': 'Services and trades',
  'footer.col.jobit': 'JobIt',
  'footer.jobit.about': 'What JobIt is',
  'footer.jobit.agents': 'MCP for agents',
  'footer.jobit.privacy': 'Privacy',
  'footer.jobit.terms': 'Terms',
  'footer.jobit.contact': 'Contact',
  'footer.legalNav': 'WeFaber',
  'footer.legal.design': 'Design',
  'footer.legal.press': 'Press',
  'footer.legal.investors': 'Investors',

  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'theme.system': 'System',

  'settings.title': 'Settings',
  'settings.nav': 'Settings groups',
  'settings.navInPage': 'In this group',
  'settings.back': 'Back to jobs',
  'settings.group.about': 'About you',
  'settings.group.looking': 'What you look for',
  'settings.group.self': 'Self-knowledge',
  'settings.group.account': 'Account and privacy',
  'settings.group.app': 'This app',
  'settings.app.title': 'This app',
  'settings.app.hint': 'How JobIt looks and moves on this device.',
  'settings.card.perfil': 'Basics',
  'settings.card.perfilHint':
    'Your education and experience: they sort the list and warn you when an offer asks for more.',
  'settings.card.cv': 'Your CV',
  'settings.card.cvHint':
    'Import a CV you already have: it is read in your browser and you choose what gets used.',
  'settings.card.cvData': 'Your details',
  'settings.card.cvDataHint':
    'Photo, where you live and languages. They stay in this browser.',
  'settings.card.cvLinks': 'Your links',
  'settings.card.cvLinksHint':
    'Links are read only if you tick them, and only when you want.',
  'settings.card.cvExtra': 'References and more',
  'settings.card.cvExtraHint': 'References and, if you want, disability.',
  'settings.card.buscojobs': 'Copy for BuscoJobs',
  'settings.card.buscojobsHint':
    'Your profile in the order of their forms, ready to paste field by field.',
  'settings.card.cvRole': 'The role you want',
  'settings.card.cvRoleHint': 'The board uses this to filter and sort offers.',
  'settings.card.search': 'Search preferences',
  'settings.card.searchHint':
    'How the list is sorted and which fields and areas interest you.',
  'settings.card.sources': 'Sources',
  'settings.card.sourcesHint':
    'Where offers come from, and your own sources if you want to add one.',
  'settings.card.test': 'Self-knowledge',
  'settings.card.account': 'Account and sync',
  'settings.card.accountHint':
    'It is the only thing in the app that lives on the server, and it is optional.',
  'settings.card.devices': 'Devices',
  'settings.card.agents': 'Agents',
  'settings.card.agentsHint':
    'Connect an agent (Claude, Cursor or any MCP client) to the search.',
  'settings.card.privacy': 'Privacy and deletion',
  'settings.card.privacyHint':
    'What is stored, what is shared and how to delete everything.',
  'settings.card.ai': 'AI keys',
  'settings.card.aiHint':
    'Use your own key for AI features instead of JobIt’s. It stays only in this browser.',
  'settings.privacyNote':
    'Nothing you write here leaves your browser unless you turn on account sync.',
  'settings.ai.localOnly':
    'Keys live only in this browser: they are not synced or stored on the server. They travel with each request for that call and are not written to logs.',
  'settings.ai.anthropic': 'Anthropic (text)',
  'settings.ai.anthropicHint': 'Used by the offer question assistant.',
  'settings.ai.elevenlabs': 'ElevenLabs (voice)',
  'settings.ai.elevenlabsHint': 'Used by voice features when you request them.',
  'settings.ai.placeholder': 'Paste your key here',
  'settings.ai.stored': 'Saved in this browser.',
  'settings.ai.notStored': 'No key: the offer’s provider is used.',
  'settings.ai.saving': 'Saving…',
  'settings.ai.saved': 'Saved.',
  'settings.ai.invalid': 'The key does not have a valid format.',
  'settings.ai.storageError': 'It could not be saved in this browser.',
  'settings.ai.retry': 'Retry',
  'settings.ai.remove': 'Remove key',

  'settings.privacy.zdr.label':
    'Full private mode: nothing optional leaves this browser',
  'settings.privacy.zdr.hint':
    'Turns off and locks the switches below. Search, your profile and the offers keep working the same: only the optional part stops travelling. Leaving the mode brings back what you had chosen.',
  'settings.privacy.zdr.locked':
    'The switches are locked while full private mode is on.',
  'settings.replay.title': 'Replay onboarding',
  'settings.replay.hint':
    'Walk through the questions again with your current data. Nothing is erased.',
  'settings.replay.action': 'Start the walkthrough',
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
    'The feeds you added are requested by this browser straight from their server: that server sees someone from your connection asked for them. API sources you declare in Sources (such as Treg) go through JobIt’s proxy, which forwards the query without storing your key.',
  'settings.privacy.feeds.sends':
    'Requested when the board opens. API sources go through JobIt’s proxy, without storing the key; your own feeds go straight to their server.',
  'settings.privacy.feeds.loses':
    'If you turn it off, the feeds stay saved but their offers stop showing up on the board.',
  'settings.privacy.ranking.label': 'Sort the list with your profile',
  'settings.privacy.ranking.hint':
    'To put what suits you first, the query carries your preferences, your education level, your years of experience and the salary you want. It travels without an account and without an identifier.',
  'settings.privacy.ranking.sends':
    'Your education level, years and salary target travel.',
  'settings.privacy.ranking.loses':
    'If you turn it off, the list sorts by date instead of fit, and you see every featured offer. Nothing else about the search changes.',
  'settings.privacy.links.label': 'Read the sites you link',
  'settings.privacy.links.hint':
    'If you mark a profile link with “let JobIt read it”, its public content is fetched to suggest data for you. GitHub is queried straight from your browser and sees your connection; your own site is fetched through JobIt’s API, which reads the page and stores nothing.',
  'settings.privacy.links.sends':
    'Only the link you marked is read, and only when you tap “Read now”.',
  'settings.privacy.links.loses':
    'If you turn it off, links stay saved but none is read and no data is suggested.',
  'settings.privacy.calendar.label': 'Connect your calendar',
  'settings.privacy.calendar.hint':
    'If you connect Google Calendar or Outlook from an interview, this browser talks straight to them to create the event: JobIt does not store the token or see the connection, and the token lives only in this browser’s session. Connecting is always your own action, interview by interview.',
  'settings.privacy.calendar.sends':
    'Only when you tap connect or create an event, and only with that interview.',
  'settings.privacy.calendar.loses':
    'If you turn it off, no calendar can be connected: the .ics file to download stays.',
  'settings.privacy.search.label': 'What you type in the search box',
  'settings.privacy.search.hint':
    'The text you type travels as the search itself, without an account and without saving any history: there is no switch because it is the search. For semantic search, the server asks Cloudflare Workers AI to turn your text into a vector (only the text is sent, nothing about you) and remembers it for an hour, indexed by a hash of the text, with nothing linking it to whoever asked. The same goes for “See offers with this” in your CV.',
  'settings.privacy.showPayload': 'See exactly what is sent',
  'settings.privacy.syncBlocked':
    'Privacy turns it off in this browser: turn it on in Settings → Privacy.',
  'settings.privacy.policy': 'Privacy policy',
  'settings.privacy.terms': 'Terms of service',
  'settings.lead': 'Your profile, how you search and how the app looks.',
  'settings.tab.appearance': 'Appearance',
  'settings.tab.language': 'Language',
  'settings.tab.accessibility': 'Accessibility',
  'settings.profile.title': 'Profile and settings',
  'settings.profile.hint':
    'Your profile, your CV, what you are looking for, sources, your account and privacy.',
  'settings.language.hint':
    'The interface language. English and Portuguese are in beta: the translation is complete and we keep reviewing it with the people using it. Offers are shown in the language they were published in.',
  'settings.language.group': 'Interface',
  'settings.theme.title': 'Theme',
  'settings.theme.hint': 'Light or dark, or whatever your device uses.',
  'settings.theme.group': 'Look',
  'settings.scale.title': 'Scale',
  'settings.scale.hint':
    'Makes text bigger or smaller, and everything sized by it: buttons, cards and spacing.',
  'settings.scale.group': 'Size',
  'settings.corners.group': 'Corners',
  'settings.corners.round': 'Standard rounding',
  'settings.corners.apple': 'Apple curve',
  'settings.corners.hint':
    'How cards, buttons and fields are rounded. The Apple curve is softer, with continuous corners; browsers that do not support it keep the standard rounding.',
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
  'map.view': 'How to view offers',
  'map.list': 'List',
  'map.map': 'Map',
  'map.a11y': 'Map of offers and companies',
  'map.area.search': 'Search this area',
  'map.area.active': 'Map area',
  'map.area.clear': 'Clear area',
  'map.near': 'Near me',
  'map.near.locating': 'Finding your location…',
  'map.near.clear': 'Clear location',
  'map.near.radius': 'Radius',
  'map.near.km': 'within {km} km',
  'map.near.using':
    'We use your location only in this browser, without sending or saving it.',
  'map.near.denied':
    'You did not allow location access. You can enable it in your browser or search by moving the map.',
  'map.near.error':
    'We could not get your location. Try again or search by moving the map.',
  'map.near.unavailable':
    'This browser does not offer location. Search by moving the map.',
  'map.km': '{km} km',
  'map.salary': 'Pay',
  'map.salary.clear': 'Clear pay range',
  'map.onMap': 'on the map',
  'map.empty.title': 'No offers with a location in this area',
  'map.empty.hint':
    'Try moving the map, widening the area or clearing a range.',
  'map.distance': '{km} km away',
  'map.center': 'View on the map: {title}',
  'map.company.count': '{n} offers',
  'map.company.countOne': '1 offer',
  'map.company.close': 'Close',
  'map.company.view': 'View {name} offers',
  'map.error.title': 'Could not load the offers map',
  'map.notice.tiles':
    'The map loads tiles from CARTO and OpenStreetMap only when you open it: your IP address goes to that service. Your location, if you use it, is calculated only in this browser and is not sent or saved.',
  'map.notice.own':
    'The map loads tiles from this same site. Your location, if you use it, is calculated only in this browser and is not sent or saved.',

  /* Interfaz: el resto del CV, el perfil y el onboarding. */
  'selftest.time.measured': 'About {min} min (average of {n} people)',
  'selftest.time.estimated': 'About {min} min, approximate',
  'selftest.intro.lead':
    '{sections} short sections ({count} statements). {time}. You choose which to do and in what order.',
  'selftest.entry.title': 'Work self-assessment test',
  'selftest.entry.lead':
    '{count} statements in {sections} sections of your choice. {time}. Answers stay in this browser and are not uploaded anywhere.',
  'onboarding.welcome.title': 'Welcome to JobIt',
  'onboarding.welcome.lead':
    'We gather the job offers in Uruguay in one place, from every field and every job site, with and without experience.',
  'onboarding.welcome.privacyLead': 'What you do here',
  'onboarding.welcome.privacyStrong': 'is not uploaded to any cloud',
  'onboarding.welcome.privacyRest':
    '. Searching for jobs requires no account or password: everything stays saved in this browser and companies see none of it.',
  'onboarding.welcome.privacyService':
    ' Account asks for only one thing, publishing a service, and it is so you can edit it later.',
  'onboarding.welcome.zdr': 'Full private mode from the start',
  'onboarding.welcome.zdrHint':
    'Leaves everything optional off and locked: no statistics, no sync and no profile data in the query. Change it anytime in Settings → Privacy.',
  'onboarding.welcome.cta': 'Got it, continue',
  'onboarding.reminder.label': 'Ether tells you the benefits of your profile',
  'onboarding.reminder.title': 'Set up your profile?',
  'onboarding.reminder.body':
    'A minute of questions and offers sort themselves for you: recommendations, "Only similar" and the self-assessment test. Everything stays in this browser and you can change it anytime.',
  'onboarding.reminder.start': 'Set up my profile',
  'onboarding.reminder.later': 'Not now',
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
    '{count} statements in {sections} sections of your choice. {time}. Your answers tune your recommendations.',
  'onboarding.test.done':
    'You already took the self-assessment test. Its results already sort your recommendations.',
  'onboarding.test.progress': 'You have done {done} of {total} sections.',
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
  'onboarding.ether.label': 'Ether, your guide through the setup',
  'onboarding.ether.welcome.hello':
    'Hi, I am Ether and I will guide you. What I say is written in advance: I do not read your answers.',
  'onboarding.ether.welcome.zdr':
    'Total privacy mode is on: I keep to it all the way through. You can change it any time in Settings.',
  'onboarding.ether.setup.ask':
    'Pick how to start: with your CV I fill in the basics in one go, or you answer one question at a time.',
  'onboarding.ether.lead.skipped': 'No problem about the last one.',
  'onboarding.ether.cv.answered':
    'Your CV already answered {questions}. Let us look only at what it could not know.',
  'onboarding.ether.cv.missed':
    'Nothing came out of the file and that is fine: we go on with the questions, one by one.',
  'onboarding.ether.studies.ask':
    'I start with studies: every offer asks for a level, and this lets me show the ones that suit you first.',
  'onboarding.ether.studies.level':
    'Noted: {level} level. If you have a specific degree, add it below and I will sharpen the list.',
  'onboarding.ether.studies.degrees':
    'Degree noted. Later I use it to suggest fields.',
  'onboarding.ether.skills.ask':
    'Courses, certifications and years of practice show which jobs are within reach. Nothing is required.',
  'onboarding.ether.skills.courses':
    'Courses added: {n}. Each one opens offers that ask for it.',
  'onboarding.ether.skills.experience':
    'That practice counts: I take it into account when I sort your list.',
  'onboarding.ether.skills.noExperience':
    'No experience is fine: JobIt is made for a first job and puts offers that do not ask for it first.',
  'onboarding.ether.perfil.ask':
    'Name, area, role and languages go into your applications and the title filter. All optional.',
  'onboarding.ether.perfil.role':
    'You are looking for “{role}”. I use it to filter the board by title.',
  'onboarding.ether.areas.ask':
    'Fields change your list the most. Mark the ones you want to see and rule out the ones you do not.',
  'onboarding.ether.areas.one':
    'You have one field. Add more if you want more variety.',
  'onboarding.ether.areas.many':
    '{n} fields marked: your list is taking shape. Next you put them in order of preference.',
  'onboarding.ether.order.ask':
    'Put them from most to least important: what is on top shows first in your list.',
  'onboarding.ether.where.ask':
    'Tell me where you can work and I put what is close to you first.',
  'onboarding.ether.where.some':
    'Areas noted: {n}. Offers from there come first.',
  'onboarding.ether.pay.ask':
    'A salary floor saves you from offers that do not fit. It is optional and stays in your browser.',
  'onboarding.ether.pay.set':
    'Noted. I use it as a floor when I sort your list.',
  'onboarding.ether.shape.ask':
    'Work mode, hours and level fine-tune the last bit. If you are unsure, leave it empty and see everything.',
  'onboarding.ether.shape.some':
    'That fine-tunes the list. You can change everything later in Settings.',
  'onboarding.ether.test.ask':
    'Optional step: {total} short sections you do one at a time, in any order.',
  'onboarding.ether.test.partial':
    'You are at {done} of {total} sections. Pick it up whenever you like, where you left off.',
  'onboarding.ether.test.done':
    'Test complete. Your result and the fields that tend to fit are in Settings.',
  'onboarding.ether.devices.ask':
    'If you already use JobIt on another device, bring your data with a QR or a code. If not, just move on.',
  'onboarding.ether.summary.some':
    'This is what we put together ({n} things). If something is off, go back: nothing is applied until you finish.',
  'onboarding.ether.summary.empty':
    'You filled in nothing and that is fine: you see all offers. Reopen this walkthrough from Settings → Privacy.',
  'onboarding.ether.done.answered':
    'Done, your list is set up with {n} choices of yours. Here it is.',
  'onboarding.ether.done.empty':
    'Done. You will see all the offers and you can adjust whenever you like.',
  'onboarding.map.label': 'Walkthrough map',
  'onboarding.map.done': 'Already seen',
  'onboarding.map.remainingOne': 'One left and you’re set',
  'onboarding.map.remainingMany': '{n} left and you’re set',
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
  'onboarding.perfil.links': 'Web and social links',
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
  'links.blocked': 'That site cannot be added as a link for safety.',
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
  'links.read.optIn': 'Let JobIt read this site to suggest profile data',
  'links.read.optIn.github':
    'GitHub’s public API is queried from your browser, no account: GitHub sees your connection. Nothing is stored in JobIt.',
  'links.read.optIn.site':
    'Your browser asks JobIt’s API for the page, which reads it for you and returns only name, role, city and links. Nothing is stored.',
  'links.read.notice':
    'Only the links you marked are read, and only when you tap “Read now”. What is read is suggested one item at a time: nothing in your profile changes until you accept it, and what was read is not stored.',
  'links.read.off': 'Link reading is turned off in Settings → Privacy.',
  'links.read.zdr':
    'Full private mode blocks link reading. Turn it off in Settings → Privacy.',
  'links.read.toggle': 'Let JobIt read it',
  'links.read.now': 'Read now',
  'links.read.reading': 'Reading…',
  'links.read.nothing': 'Nothing new to suggest from this site.',
  'links.read.via.github': 'GitHub’s public API, from your browser',
  'links.read.via.site': 'Through JobIt’s API, storing nothing',
  'links.read.linkedin':
    'LinkedIn can’t be read: it has no open API and JobIt does not scrape. Open your profile, “More” → “Save to PDF”, and upload that file in Import CV. An exported BuscoJobs PDF works there too.',
  'links.read.linkedinGo': 'Go to Import CV',
  'links.read.proposals': 'Suggestions',
  'links.read.proposalsHint':
    'Accept or discard each one. Accepting only changes that item.',
  'links.read.current': 'Now: {value}',
  'links.read.accept': 'Accept',
  'links.read.discard': 'Discard',
  'links.read.field.name': 'Name',
  'links.read.field.role': 'Role',
  'links.read.field.place': 'Where you live',
  'links.read.field.link': 'Link',
  'links.read.field.skill': 'Skill',
  'links.read.error.off': 'Reading is turned off for this link or in Privacy.',
  'links.read.error.unreadable': 'This link can’t be read.',
  'links.read.error.notfound': 'GitHub did not find that user.',
  'links.read.error.rate':
    'GitHub paused requests from your connection for a while. Try again later.',
  'links.read.error.blocked':
    'That site is not public: JobIt only reads pages on the open internet.',
  'links.read.error.invalid':
    'That address can’t be read. It must be a public http or https page.',
  'links.read.error.unreachable': 'That site could not be opened.',
  'links.read.error.not_html': 'That link is not a web page.',
  'links.read.error.timeout': 'The site took too long to respond.',
  'links.read.error.network':
    'Could not read it. Check your connection and try again.',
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
  'mcp.tabUrl': 'By URL',
  'mcp.byUrlHint':
    'Paste this into the MCP server settings of your client (Claude, Cursor, …) and restart it. No need to clone anything.',
  'mcp.tabLocal': 'On your machine',
  'mcp.localHint':
    'For those who prefer the local server over stdio. Requires Bun and the cloned repo; adjust the path. It points to the public JobIt API.',
  'mcp.tools': 'What it can do',
  'mcp.readOnly':
    'Read only: the agent writes nothing and does not touch what is saved in this browser.',
  'mcp.github': 'See the MCP server on GitHub',

  /* CV: lectura y revisión en el onboarding y en Perfil. */
  'cv.title': 'Import your CV',
  'cv.explainBefore': 'I read the file',
  'cv.explainHere': 'in this browser',
  'cv.explainAfter':
    ' and look for your degrees, courses and years of experience{extra}. It is not uploaded anywhere. Your LinkedIn profile (open it, “More” → “Save as PDF”) and an exported BuscoJobs PDF work too.',
  'cv.extraLinks': ', languages and links',
  'cv.pick': 'Choose a file (PDF or text)',
  'cv.addToProfile': 'Add to my profile',
  'cv.notLeft': 'The file does not leave your browser',
  'cv.found': 'I found {n} things',
  'cv.foundOne': 'I found 1 thing',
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
  'cv.ether.title': 'Ether is processing your CV',
  'cv.ether.found': 'Ether found: {text}',
  'cv.beat.uploading': 'Reading the file…',
  'cv.beat.analyzing': 'Looking for studies, courses and experience…',
  'cv.beat.answered': 'I have what I found',
  'cv.bubble.photo': 'CV photo',
  'cv.bubble.education': 'Education level: {value}',
  'cv.bubble.degrees': 'Degrees: {value}',
  'cv.bubble.courses': 'Courses: {value}',
  'cv.bubble.experience': 'Experience: {value}',
  'cv.bubble.languages': 'Languages: {value}',
  'cv.bubble.links': 'Links: {value}',
  'cv.bubble.places': 'Area: {value}',
  'cv.bubble.categories': 'Fields: {value}',
  'cv.error.scanned':
    'Almost no text could be read. If the PDF is a scanned photo, export it again as a text PDF.',
  'cv.error.nothing':
    'The file was read but no degrees or courses from the list were recognized. You can add them by hand.',
  'cv.error.open': 'The file could not be opened. Try a text PDF or a .txt.',
  'cv.error.size':
    'The file is over 8 MB. Try the CV alone, without attachments.',
  'cv.group.photo': 'Photo',
  'cv.group.place': 'Location',
  'cv.group.education': 'Education level',
  'cv.group.degrees': 'Degrees',
  'cv.group.courses': 'Courses and certifications',
  'cv.group.experience': 'Years of experience',
  'cv.group.languages': 'Languages',
  'cv.group.links': 'Web and networks',
  'cv.group.categories': 'Suggested fields',
  'cv.photo.use': 'Use the CV photo',
  'cv.photo.alt': 'CV photo',
  'cv.photo.none':
    'I did not find a photo in this PDF. You can upload it in Data.',
  'cv.photo.existing':
    'The PDF has a photo, but you already have one in your profile: yours is kept.',
  'cv.preview.title': 'This is how your profile would look',
  'cv.preview.hint':
    'It is added to what you already have; untick anything you do not want.',
  'cv.preview.photoValue': 'The one from the CV',
  'cv.preview.photoExisting': 'The one you already have',
  'cv.degreesPlaceholder':
    'Search your degree: high school, UTU, bachelor degree…',
  'cv.coursesPlaceholder': 'Search: English, Excel, licence, first aid…',
  'cv.noExperience': 'No experience',
  /* Copy for BuscoJobs: the profile ordered like their forms. */
  'buscojobs.intro':
    'Your profile ordered like BuscoJobs forms. Copy field by field what it asks for; nothing leaves this browser.',
  'buscojobs.nameHint': 'Saved in this browser and used as your signature.',
  'buscojobs.leadership': 'Leadership',
  'buscojobs.declaredYes': 'Yes',
  'buscojobs.copyAll': 'Copy all',
  'buscojobs.copied': 'Copied.',
  'buscojobs.copy': 'Copy',
  'buscojobs.copyAria': 'Copy {field}',
  'buscojobs.copyMessageAria': 'Copy presentation message',
  'buscojobs.local': 'Does not leave this browser',
  'buscojobs.copyFailed':
    'I could not copy it: select the text and copy it by hand.',
  'buscojobs.empty': 'No data: fill it in your profile and it shows up here.',
  'buscojobs.missingContact':
    'BuscoJobs also asks for email and phone: JobIt does not store them, so you enter them there.',
  'buscojobs.messageTitle': 'Presentation message',
  'buscojobs.messageHint':
    'For the presentation field or a spontaneous application.',
  'buscojobs.messageOffers':
    'For a specific offer, “Build message” on the offer fills it with the role and company and copies it in one tap.',
  'buscojobs.field.name': 'Name',
  'buscojobs.field.location': 'Location',
  'buscojobs.field.education': 'Education level',
  'buscojobs.field.degrees': 'Degrees',
  'buscojobs.field.courses': 'Courses and certifications',
  'buscojobs.field.experience': 'Years of experience',
  'buscojobs.field.skills': 'Skills',
  'buscojobs.field.languages': 'Languages',
  'buscojobs.field.links': 'Web and social',
  'buscojobs.field.role': 'Desired role',
  'buscojobs.field.references': 'References',
  'buscojobs.field.disability': 'Disability (optional)',
  /* Take-home pay: from an offer's nominal salary to what is left each month. */
  'net.title': 'Take-home pay',
  'net.lead':
    'From the salary an offer publishes to what you keep each month, with contributions and the commute taken off.',
  'net.privacy':
    'The maths runs in your browser and never leaves it. Your family situation and commute are remembered in this browser for next time; the pay you type is not stored.',
  'net.areas': 'Take-home pay sections',
  'net.area.calc': 'Calculator',
  'net.area.compare': 'Comparison',
  'net.form.title': 'Your details',
  'net.nominal': 'Nominal salary',
  'net.nominalHint': 'The monthly amount before deductions, in pesos.',
  'net.children': 'Dependent children',
  'net.childrenHint': 'Under 18 in your care. Each one lowers income tax.',
  'net.spouse': 'Spouse or partner',
  'net.spouseHint':
    'With a partner the health contribution goes up, unless you already have medical cover on your own.',
  'net.yes': 'Yes',
  'net.no': 'No',
  'net.commute': 'How you get there',
  'net.commuteHint':
    'The bus fare and the petrol do not come out of your salary, but they do come out of your pocket.',
  'net.mode.none': 'No commute',
  'net.mode.bus': 'Bus (STM)',
  'net.mode.car': 'Car',
  'net.trips': 'Trips per day',
  'net.tripsHint': 'There and back is two.',
  'net.days': 'Days per month',
  'net.daysHint': 'The days you go to work.',
  'net.km': 'Kilometres per day',
  'net.kmHint': 'There and back together.',
  'net.consumption': 'Consumption (L/100 km)',
  'net.consumptionHint':
    'Your car consumption. If you do not know it, 8 is a common figure.',
  'net.result.title': 'What you keep',
  'net.row.nominal': 'Nominal',
  'net.row.bps': 'BPS contributions',
  'net.row.frl': 'Retraining fund',
  'net.row.fonasa': 'Health cover ({rate})',
  'net.row.irpf': 'Income tax',
  'net.row.contributions': 'Contributions',
  'net.row.net': 'Take-home',
  'net.row.commute': 'Commute',
  'net.row.left': 'Left each month',
  'net.estimate':
    'This is an estimate with {year} values: it is not an official payroll and does not replace the one your employer gives you.',
  'net.notCovered':
    'It assumes a full month with the situation you picked. It leaves out the thirteenth-month bonus, holiday pay, overtime and other items.',
  'net.sources': 'What it is based on',
  'net.source.bpc': 'IMPO: 2026 BPC decree',
  'net.source.bps': 'BPS: current values',
  'net.source.irpf': 'BPS: 2026 income tax scale',
  'net.source.dgi': 'DGI: income tax for employees',
  'net.source.bus': 'Montevideo City Hall: STM fares',
  'net.source.fuel': 'MIEM: petrol price',
  'net.compare.lead':
    'Up to {n} saved offers that publish a salary in pesos, with the same situation and commute you chose in the calculator.',
  'net.compare.empty':
    'Nothing to compare yet. Save some offers from the list and come back: they line up here.',
  'net.compare.loading': 'Fetching your saved offers…',
  'net.compare.missing':
    'None of your saved offers publishes a salary in pesos.',
  'net.compare.caption': 'Take-home pay of the saved offers',
  'net.compare.offer': 'Offer',
  'net.compare.skipped': 'Left out of the table: {n} saved offers.',
  'net.openFromJob': 'See what you keep',
  'net.fromJob.left': 'You keep about {amount} a month',

  'changelog.title': 'JobIt news',
  'changelog.lead': 'What changed in each version and where to try it.',
  'changelog.new': 'New',
  'changelog.internal': 'Internal',
  'deviceSync.hint':
    'Move your data from your computer to your phone with a QR code or a short code. No account, no email.',
  'deviceSync.blockedOff':
    'Sync is turned off in Privacy: this browser sends and fetches nothing.',
  'deviceSync.blockedZdr':
    'Full private mode keeps sync off and locked. Turn it off in Privacy to link devices.',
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

  'deviceSync.enter.missing': 'Enter the code shown on the other device.',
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
  'changelog.where': 'Where to try it',
  'changelog.try': 'Try it',
  'changelog.search': 'Search the news',
  'changelog.type.label': 'Type',
  'changelog.type.all': 'All types',
  'changelog.type.news': 'News',
  'changelog.type.test': 'Test',
  'changelog.type.applications': 'Applications',
  'changelog.type.analyst': 'Analyst',
  'changelog.date.label': 'Date',
  'changelog.date.all': 'All dates',
  'changelog.date.month': 'This month',
  'changelog.date.last30': 'Last 30 days',
  'changelog.sort.label': 'Order',
  'changelog.sort.newest': 'Newest first',
  'changelog.sort.oldest': 'Oldest first',
  'changelog.onlyNew': 'Only new',
  'changelog.count': '{n} news items',
  'changelog.empty': 'No news items with those filters.',
  'changelog.clear': 'Clear filters',
  'changelog.agent.title': 'Take it to your agent',
  'changelog.agent.lead':
    'The same JobIt search inside Claude, Cursor or VS Code: over MCP and without an account.',

  'feedback.open': 'Feedback',
  'feedback.title': 'Tell us what happened',
  'feedback.lead': 'Your comment reaches the people who make JobIt.',
  'feedback.kind.label': 'Type',
  'feedback.kind.bug': 'Problem',
  'feedback.kind.idea': 'Idea',
  'feedback.kind.other': 'Other',
  'feedback.kind.report': 'Content',
  'feedback.element.attach': 'Mark an element',
  'feedback.element.attached': 'Marked element',
  'feedback.element.remove': 'Remove the element',
  'feedback.element.hint': 'Tap the element on the page you want to point at.',
  'feedback.element.cancel': 'Cancel',
  'feedback.message.label': 'Comment',
  'feedback.required': 'Write a comment to send.',
  'feedback.messagePlaceholder':
    'Tell us what happened or what you would change…',
  'feedback.contact.label': 'Contact (optional)',
  'feedback.contactPlaceholder': 'Your email or username, if you want a reply',
  'feedback.send': 'Send',
  'feedback.sending': 'Sending…',
  'feedback.cancel': 'Cancel',
  'feedback.close': 'Close',
  'feedback.sent': 'Thanks, we got it.',
  'feedback.sentLead':
    'We will take a look. If you left a contact and we need to, we will reply.',
  'feedback.error': 'Could not send. Try again in a while.',
  'feedback.export': 'Export JSON',
  'feedback.note':
    'Your comment, the page you were on, your recent actions on the page and a screenshot are sent. No tracking.',
  'feedback.identify': 'It will be sent as @{handle}.',

  'tabs.label': 'Board lists',

  'tabs.all': 'Offers',

  'tabs.services': 'Services',

  'tabs.saved': 'Saved',

  'tabs.market': 'Market',

  'market.rubro.label': 'Sector',
  'market.rubro.hint':
    'Filters everything on this tab, downloads included: charts, tables and the map.',
  'market.rubro.loading': 'Loading the market for this sector…',
  'market.rubro.error':
    'Could not load the market for this sector. Try again in a while.',
  'market.filter.label': 'Filter what is shown',
  'market.filter.zonas': 'Filter by department',
  'market.filter.roles': 'Filter by role or field',
  'market.filter.clear': 'Clear',
  'market.salary.median': 'Median salary',
  'chart.bars': 'Bars',
  'chart.donut': 'Pie',
  'chart.table': 'Table',
  'chart.others': 'Others {n}',
  'chart.total': 'Total',
  'chart.donutLabel': 'Breakdown by category',
  'chart.name': 'Name',
  'chart.part': 'Share',
  'chart.unit.offers': 'Offers',
  'chart.empty': 'No data to show.',
  'market.heat.title': 'Where the work is',
  'market.heat.hint':
    'How many offers are published in each department. Schematic map, not official: good to locate, not to measure borders.',
  'market.heat.cell': '{name}: {offers}',
  'market.heat.detail':
    '{name}: {offers} · {share} of the country · rank {rank}',
  'market.heat.attribution':
    '© OpenStreetMap contributors · geoBoundaries (URY ADM1), ODbL 1.0',
  'market.heat.empty': 'No department has offers for this sector.',
  'market.heat.less': 'Fewer',
  'market.heat.more': 'More',
  'market.heat.ranked': 'Departments ranking',
  'market.trend.help':
    'Use the arrow keys to move between days. Hover or tap to see a day.',

  /* Entrepreneurs (?view=business). */
  'business.title': 'Entrepreneurs',
  'business.lead':
    'The numbers a business in Uruguay looks at: prices, wages, taxes and what your field pays. No account needed.',
  'business.nav': 'Entrepreneurs sections',
  'business.disclaimer':
    'General information taken from official sources. It does not replace your accountant or what BPS or DGI say about your case.',
  'business.group.indicators': 'Indicators',
  'business.group.market': 'Your market',
  'business.group.advisory': 'Advice',
  'business.country': 'Uruguay today',
  'business.country.lead':
    'How many companies there are, how the economy is doing and how many people work.',
  'business.prices': 'Prices and dollar',
  'business.prices.lead':
    'How much prices rose, and what currencies and the UI are worth.',
  'business.wages': 'Wages and contributions',
  'business.wages.lead': 'The legal minimum to hire and pension contributions.',
  'business.taxes': 'Taxes',
  'business.taxes.lead':
    'The general VAT and IRAE rates, and the fixed fee for small companies.',
  'business.mono': 'Monotributo',
  'business.mono.lead': 'What you pay each month and how much you can bill.',
  'business.meta.from': 'In force from {date}',
  'business.meta.period': 'Data for {date}',
  'business.meta.verified': 'Checked on {date}',
  'business.meta.stale': 'There may be a newer value: check the source.',
  'business.card.companies': 'Companies',
  'business.card.companies.hint':
    'Active companies, from the quarterly INE report.',
  'business.card.gdp': 'Gross Domestic Product (GDP)',
  'business.card.gdp.hint': 'How much the economy grew.',
  'business.card.labour': 'Labour market',
  'business.card.labour.hint': 'Whole country, monthly INE estimate.',
  'business.card.population': 'Population',
  'business.card.population.hint': 'People counted in the last census.',
  'business.card.inflation': 'Inflation (CPI)',
  'business.card.inflation.hint': 'Change in the Consumer Price Index.',
  'business.card.wage': 'National minimum wage',
  'business.card.wage.hint':
    'This is the general floor. Your field may have a higher one set by its Wage Council.',
  'business.card.wageNext': 'Minimum wage for 2027',
  'business.card.wageNext.hint':
    'Announced by the government on 16 December 2026. We have not found the published decree yet.',
  'business.card.contributions': 'BPC and pension contribution',
  'business.card.contributions.hint':
    'Industry and Commerce rates, on gross pay.',
  'business.card.iva': 'VAT (IVA)',
  'business.card.iva.hint':
    'The minimum rate only covers the goods and services listed in the law.',
  'business.card.irae': 'IRAE (business income tax)',
  'business.card.irae.hint':
    'Tax on company income, applied to net taxable income.',
  'business.card.literalE': 'Minimum VAT (literal E)',
  'business.card.literalE.hint':
    'Fixed monthly fee for companies under the income cap. The reduced fee does not apply to restarts or to every type of company.',
  'business.card.monotributoCaps': 'Annual caps',
  'business.card.monotributoCaps.hint':
    'Above the cap, monotributo no longer applies.',
  'business.ind.population': 'Inhabitants',
  'business.ind.gdpYear': 'Against the same quarter last year',
  'business.ind.gdpQuarter':
    'Against the previous quarter, seasonally adjusted',
  'business.ind.labourActivity': 'Activity rate',
  'business.ind.labourEmployment': 'Employment rate',
  'business.ind.labourUnemployment': 'Unemployment rate',
  'business.ind.labourInformal': 'Work without social security registration',
  'business.ind.companiesActive': 'Active companies',
  'business.ind.companiesGrowth': 'Change in a year',
  'business.ind.companiesBorn': 'Opened in the quarter',
  'business.ind.companiesClosed': 'Closed in the quarter',
  'business.ind.ipcMonth': 'In the month',
  'business.ind.ipcYear': 'Year to date',
  'business.ind.ipc12': 'Last 12 months',
  'business.ind.wageMonth': 'Per month',
  'business.ind.wageDay': 'Per day',
  'business.ind.wageHour': 'Per hour',
  'business.ind.wageNextJanuary': 'Per month, from 1 January',
  'business.ind.wageNextJuly': 'Per month, from 1 July',
  'business.ind.bpc': 'BPC (base unit for contributions and IRPF)',
  'business.ind.pensionWorker': 'Pension, paid by the worker',
  'business.ind.pensionEmployer': 'Pension, paid by the company',
  'business.ind.ivaBasic': 'Basic rate',
  'business.ind.ivaMinimum': 'Minimum rate',
  'business.ind.irae': 'Rate',
  'business.ind.literalE': 'Monthly fee',
  'business.ind.literalEFirst': 'First 12 months (25%)',
  'business.ind.literalESecond': 'Second 12 months (50%)',
  'business.ind.literalEInvoice':
    'If you only use e-invoices: maximum on the month’s income',
  'business.ind.literalECap': 'Annual income cap',
  'business.ind.monotributoSolo': 'Income, sole proprietorship',
  'business.ind.monotributoPartners': 'Income, de facto partnership',
  'business.ind.monotributoAssets': 'Assets',
  'business.sectors.title': 'Data by sector',
  'business.sectors.hint':
    'Retail, construction, food, technology and more: how many companies there are, how that changed and what each sector does. In Spanish.',
  'business.sectors.link': 'Choose a sector',
  'business.rates.title': 'Exchange rate',
  'business.rates.hint':
    'Uruguayan pesos per unit, from the Central Bank. It is the official reference, not an exchange house price.',
  'business.rates.loading': 'Loading exchange rates…',
  'business.rates.error':
    'The Central Bank did not respond. Try again or check its website.',
  'business.rate.USD': 'US dollar',
  'business.rate.EUR': 'Euro',
  'business.rate.BRL': 'Brazilian real',
  'business.rate.ARS': 'Argentine peso',
  'business.rate.UI': 'Indexed Unit (UI)',
  'business.irpf': 'IRPF (income tax)',
  'business.irpf.lead':
    'What is withheld each month from people on your payroll.',
  'business.irpf.title': 'IRPF for employees',
  'business.irpf.hint':
    'Monthly scale: each rate applies only to the part of the pay within its band, and deductions are subtracted afterwards.',
  'business.irpf.band': 'Monthly band',
  'business.irpf.rate': 'Rate',
  'business.irpf.upTo': 'Up to {to}',
  'business.irpf.between': '{from} to {to}',
  'business.irpf.above': 'Over {from}',
  'business.irpf.calc': 'Work out take-home pay',
  'business.pay.title': 'What you pay each month',
  'business.pay.hint':
    'Sole proprietorship with no employees, general regime, started since 2021. The first two years cost less.',
  'business.pay.cover': 'Health cover',
  'business.pay.first': 'Months 1 to 12',
  'business.pay.second': 'Months 13 to 24',
  'business.pay.third': 'From month 25',
  'business.cover.none': 'No Fonasa',
  'business.cover.alone': 'Fonasa, no spouse or children',
  'business.cover.aloneChildren': 'Fonasa, with children',
  'business.cover.couple': 'Fonasa, with spouse',
  'business.cover.coupleChildren': 'Fonasa, with spouse and children',
  'business.pending.title': 'Not verified yet',
  'business.pending.hint':
    'We have not confirmed this against the official source yet, so we show no number.',
  'business.pending.employerRest':
    'Fonasa, FRL and Guarantee Fund paid by the company',
  'business.pending.monotributoPartnerPayments':
    'Monotributo payments for de facto partnerships',
  'business.market': 'Field and area',
  'business.market.lead':
    'What is being offered and how many people are wanted, from the jobs published today.',
  'business.market.department': 'Department',
  'business.market.allCategories': 'All fields',
  'business.market.country': 'Whole country',
  'business.market.empty': 'No jobs match both',
  'business.market.emptyHint': 'Try another department or all fields.',
  'business.market.fig.offers': 'Published jobs',
  'business.market.fig.fresh': '{n} in 30 days',
  'business.market.fig.band': 'Half, {min} to {max}',
  'business.market.fig.noSalary': 'Too few published salaries',
  'business.market.fig.publish': 'State the salary',
  'business.market.fig.entry': 'Ask for no experience',
  'business.market.fig.of': '{n} of {total}',
  'business.market.chart': 'Who you compete with for people',
  'business.market.cut.pay': 'Pay by role',
  'business.market.cut.roles': 'Roles',
  'business.market.cut.departments': 'Departments',
  'business.market.cut.categories': 'Fields',
  'business.market.payHint':
    'Median salary published by each role’s jobs, when there are at least five. Tap one to see them.',
  'business.market.countHint':
    'Number of published jobs. Tap a row to see them.',
  'business.market.payNote': '{median} · {n} jobs',
  'business.market.noPay':
    'No role has five published salaries with this selection.',
  'business.market.source':
    'Taken from the jobs JobIt gathers, the same ones as Market. It is not a salary survey.',
  'business.advisory': 'AI advice',
  'business.advisory.lead':
    'Questions about your business, answered with these same numbers.',
  'business.advisory.soon': 'In the works',
  'business.advisory.soonHint':
    'It does not work yet and nothing is charged. The plan is for it to be a paid service; the price is not set.',
  'business.advisory.what': 'What it would do',
  'business.advisory.whatHint':
    'Answer using this section’s indicators and market, citing the source of each number. It would not replace an accountant.',
  'business.advisory.data': 'What it would store',
  'business.advisory.dataHint':
    'The proposal: the plan and how many queries were used per day, never the question or the answer. Today we ask for and store nothing.',

  'tabs.savedGroup': 'Saved and follow-up',

  /* Profile: photo and custom sources for the board. */
  'profile.photo.title': 'Photo',
  'profile.photo.pick': 'Choose a photo',
  'profile.photo.preview': 'Photo preview',
  'profile.photo.zoom': 'Zoom in',
  'profile.photo.moveX': 'Move left and right',
  'profile.photo.moveY': 'Move up and down',
  'profile.photo.use': 'Use this photo',
  'profile.photo.change': 'Change photo',
  'profile.photo.upload': 'Upload photo',
  'profile.photo.remove': 'Remove',
  'profile.photo.alt': 'Your photo',
  'profile.photo.note':
    'You crop and resize it right here. The original is not saved and nothing is uploaded.',
  'profile.photo.errorType': 'Use a JPG, PNG or WebP photo.',
  'profile.photo.errorSize': 'That photo is too large. Try another one.',
  'profile.photo.errorOpen': 'I could not open that photo. Try another one.',
  'profile.photo.errorProcess':
    'I could not process the photo in this browser.',

  'profile.sources.title': 'Custom sources',
  'profile.sources.hintBefore':
    'For anyone who can publish their own feed: a URL that returns JSON with an array of offers, or an object with',
  'profile.sources.hintAfter':
    '. It is read from your browser, so it has to be served over https with CORS open. It does not go through the JobIt API.',
  'profile.sources.use': 'Use {label}',
  'profile.sources.remove': 'Remove {label}',
  'profile.sources.loading': 'Reading…',
  'profile.sources.count': '{n} offers',
  'profile.sources.error.url': 'The address has to start with https://',
  'profile.sources.error.http': 'It answered {status}',
  'profile.sources.error.shape':
    'Expected an array of offers or an object with "jobs"',
  'profile.sources.error.empty': 'No entry had title and apply_url',
  'profile.sources.error.timeout': 'It took too long to answer',
  'profile.sources.error.network':
    'Could not read it. Is it published with CORS open?',
  'profile.sources.full': 'You reached the maximum of {max} custom sources.',
  'profile.sources.urlLabel': 'Feed URL',
  'profile.sources.urlPlaceholder': 'https://my-server/jobs.json',
  'profile.sources.nameLabel': 'Source name',
  'profile.sources.namePlaceholder': 'Name (optional)',
  'profile.sources.add': 'Add',
  'profile.sources.formatToggle': 'See the expected format',
  'profile.sources.formatOnly': 'Only',
  'profile.sources.formatAnd': 'and',
  'profile.sources.formatRequired':
    'are required. The rest follows the same values as the API:',
  'profile.sources.formatCategory': 'as the sector slug,',
  'profile.sources.formatLevel': 'entry/mid/senior,',
  'profile.sources.formatRemote': 'remote/hybrid,',
  'profile.sources.formatJobType': 'full_time/part_time/internship.',

  'apiSource.title': 'Sources by API',
  'apiSource.hint':
    'With a source key, its offers join your board like any other. The key stays in this browser: it does not travel with the account and is not stored on the server.',
  'apiSource.getKey': 'Get a key',
  'apiSource.enable': 'Use {name}',
  'apiSource.keyLabel': '{name} key',
  'apiSource.keyPlaceholder': 'Paste your key',
  'apiSource.loading': 'Reading…',
  'apiSource.count': '{n} offers',
  'apiSource.private':
    'The key stays in this browser. Sources that cannot be queried directly go through the JobIt relay, which stores neither the key nor the query.',
  'apiSource.countryNote':
    'Showing sources for {country}. Uruguay-only sources are hidden when another country is active.',
  'apiSource.treg.ownKey':
    'You are using your own key: it does not use the shared quota.',
  'apiSource.treg.quota':
    'Shared key: {remaining} of {limit} searches left today.',
  'apiSource.treg.premium':
    'Premium: {limit} searches per day with the shared key.',
  'apiSource.treg.premiumHint': 'Premium gives you more searches per day.',
  'apiSource.treg.sharedSignedOut':
    'Sign in to use JobIt’s shared key, or add your own key.',
  'apiSource.error.sinClave': 'The key is missing',
  'apiSource.error.sinClaveCuenta': 'Sign in or add your own key',
  'apiSource.error.claveInvalida': 'The key is not valid or expired',
  'apiSource.error.sinCupo': 'Your key has no balance',
  'apiSource.error.sinCupoDiario':
    'Your quota for today is used up. Add your own key or upgrade to Premium.',
  'apiSource.error.sinRespuesta': 'No answer',
  'apiSource.error.sinOfertas': 'It returned no offers',
  'apiSource.error.formatoRaro': 'The answer was not understood',
  'tabs.tracking': 'Follow-up',

  'tabs.chips.all': 'All',

  'filters.open': 'Open filters',
  'filters.openActive': 'Open filters ({n} active)',
  'filters.more': 'More filters',
  'filters.moreActive': 'More filters ({n} active)',
  'filters.category': 'Industry',

  'filters.categoryAll': 'All industries',

  'filters.department': 'Department',

  'filters.departmentAll': 'The whole country',

  'filters.company': 'Company',

  'filters.companyAll': 'All companies',

  'filters.jobType': 'Schedule',

  'filters.jobTypeAll': 'Any schedule',

  'filters.level': 'Level',

  'filters.levelAll': 'Any level',

  'filters.mode': 'Work mode',

  'filters.modeAll': 'Any work mode',

  'filters.days': 'Posted',

  'filters.daysAll': 'Any date',

  'filters.days3': 'Last 3 days',

  'filters.days7': 'Last 7 days',

  'filters.days14': 'Last 14 days',

  'filters.days30': 'Last 30 days',

  'filters.state': 'Public sector',

  'filters.similar': 'Only similar',

  'filters.noExperience': 'No experience',

  'filters.myCompanies': 'From my experience',

  'filters.reviewDiscarded': 'See the ones you discarded ({n})',

  'filters.backToOffers': 'Back to offers',

  'filters.clear': 'Clear filters',

  'filters.removeToken': 'Remove {label}',
  'filters.sheetTitle': 'Filters',
  'filters.sheetClose': 'Close filters',
  'filters.showAll': 'See offers',
  'filters.showResults': 'See {label}',

  'search.label': 'Search offers',

  'search.placeholder':
    'Search by title, company, city or a word from the description',

  'search.placeholderShort': 'Job or company',
  'search.clear': 'Clear search',

  'search.shortcuts': 'Search shortcuts',

  'search.helpLead':
    'Type them in the search box; plain text keeps searching as always. You can mix several, for example',

  'search.close': 'Close',

  'search.short.mention': 'Offers from that company.',

  'search.short.title': 'Only the job title.',

  'search.short.location': 'City or department.',

  'search.short.category': 'The industry.',

  'search.short.level': 'Junior, semi or senior.',

  'search.short.mode': 'On-site, remote or hybrid.',

  'search.short.jobType': 'Full time, part time or internship.',

  'search.short.salary': 'From that salary up.',

  'search.short.noExperience': 'That ask for no experience.',

  'search.short.days': 'Posted in the last N days.',

  /* Ctrl+K palette: commands and semantic search. */
  'command.open': 'Open search and commands',
  'command.trigger': 'Search',
  'command.kbd': 'Ctrl K',
  'command.kbd.esc': 'Esc',
  'command.title': 'Search offers or go to…',
  'command.inputLabel': 'Search offers or commands',
  'command.placeholder': 'Search offers by meaning or type a command',
  'command.results': 'Results and commands',
  'command.close': 'Close',
  'command.back': 'Back to search',
  'command.premium': 'Premium',
  'command.group.views': 'Go to',
  'command.group.actions': 'Actions',
  'command.group.settings': 'Settings',
  'command.group.offers': 'Offers',
  'command.empty': 'No commands for that.',
  'command.minChars': 'Type at least 2 letters to search offers by meaning.',
  'command.search.loading': 'Searching offers by meaning…',
  'command.search.empty': 'We found no offers for that.',
  'command.search.unavailable':
    'Semantic search is unavailable right now. Commands still work.',
  'command.search.error': 'Search failed. Try again.',
  'command.search.viewAll': 'See all results',
  'command.search.count': '{n} offers',
  'command.hint.navigate': 'Navigate',
  'command.hint.select': 'Select',
  'command.hint.close': 'Close',
  'command.view.offers': 'Offers',
  'command.view.saved': 'Saved',
  'command.view.tracking': 'Tracking',
  'command.view.applications': 'My applications',
  'command.view.services': 'Services',
  'command.view.market': 'Market',
  'command.view.business': 'Entrepreneurs',
  'command.view.news': 'News',
  'command.view.analyst': 'Market analyst',
  'command.view.test': 'Self-knowledge test',
  'command.view.salary': 'Salary calculator',
  'command.view.help': 'Help',
  'command.view.changelog': 'JobIt news',
  'command.action.ether': 'Ask Ether',
  'command.action.etherHint': 'Assistant with premium plan',
  'command.action.replayOnboarding': 'Replay onboarding',
  'command.action.replayOnboardingHint':
    'Go through the questions again without erasing your data',
  'command.settings.profile': 'Profile and basic details',
  'command.settings.cv': 'Your CV',
  'command.settings.search': 'Search preferences',
  'command.settings.sources': 'Offer sources',
  'command.settings.self': 'Self-knowledge',
  'command.settings.account': 'Account and sync',
  'command.settings.devices': 'Devices',
  'command.settings.privacy': 'Privacy and erasure',
  'command.settings.ai': 'AI keys',
  'command.settings.appearance': 'Appearance',
  'command.settings.language': 'Language',
  'command.settings.accessibility': 'Accessibility',

  /* Ether in the palette: ephemeral chat and external provider notice. */
  'ether.chat.title': 'Ether',
  'ether.chat.subtitle': 'JobIt assistant',
  'ether.chat.intro':
    'Ask me anything about job searching, CVs, interviews or how to use JobIt.',
  'ether.chat.messages': 'Conversation with Ether',
  'ether.chat.youLabel': 'Your message',
  'ether.chat.etherLabel': 'Ether’s reply',
  'ether.chat.loadingStatus': 'Checking Ether status…',
  'ether.chat.statusError': 'Could not check Ether status.',
  'ether.chat.needSignIn':
    'Sign in to your account to use Ether. The assistant is included in the premium plan.',
  'ether.chat.needPremium':
    'Ether is an assistant for premium-plan accounts. You can keep using semantic search and palette commands.',
  'ether.chat.unavailable': 'Ether is unavailable right now. Try again later.',
  'ether.chat.retry': 'Retry',
  'ether.chat.limitReached':
    'You reached Ether’s daily limit ({limit} questions). Try again tomorrow.',
  'ether.chat.limitInline': 'You reached the daily limit. It resets tomorrow.',
  'ether.chat.remaining': '{remaining} of {limit} questions left today',
  'ether.chat.consentTitle': 'Before asking',
  'ether.chat.consent':
    'Anthropic processes your message to generate the reply. It is not stored or added to your data; do not type sensitive details.',
  'ether.chat.accept': 'I understand Anthropic processes my message.',
  'ether.chat.providerNote':
    'Anthropic processes your message. The conversation is not stored.',
  'ether.chat.placeholder': 'Ask Ether about job searching, CVs or interviews…',
  'ether.chat.send': 'Send',
  'ether.chat.sending': 'Ether is thinking…',
  'ether.chat.keyHint': 'Enter sends · Shift+Enter adds a new line',
  'ether.chat.new': 'New conversation',
  'ether.chat.error.signedOut':
    'Your session is not active. Sign in again to use Ether.',
  'ether.chat.error.premium': 'Ether requires an active premium plan.',
  'ether.chat.error.limit':
    'You reached Ether’s daily limit. Try again tomorrow.',
  'ether.chat.error.invalid':
    'The message must be between 1 and 1000 characters.',
  'ether.chat.error.unavailable': 'Ether is unavailable right now.',
  'ether.chat.error.provider':
    'Ether’s provider did not reply. Try again in a while.',
  'ether.chat.error.timeout': 'Ether took too long to reply. Try again.',
  'ether.chat.error.generic': 'Could not get a reply. Try again.',

  'board.count.showing': 'showing {n}',

  'board.count.discarded': '{n} discarded',

  'board.count.match': 'sorted for you',

  'board.count.closing': 'closing soonest first',

  'board.hint.state':
    'Public calls from Uruguay Concursa, ordered by the one that closes first.',

  'board.hint.tracking':
    'The ones you already sent, with each status. Tap one to see the offer.',

  'board.hint.saved':
    'The ones you marked to think about. They move to Follow-up by themselves when you apply.',

  'board.compare.start': 'Compare',
  'board.compare.pick': 'Pick',
  'board.compare.region': 'Compare saved offers',
  'board.compare.hint':
    'Pick 2 to {n} saved offers to compare them side by side.',
  'board.compare.limit':
    'You reached the limit of {n} offers to compare. Remove one to pick another.',
  'board.compare.cancel': 'Cancel',
  'board.compare.action': 'Compare ({n})',

  'board.discarded.one': 'You are looking at the offer you discarded.',

  'board.discarded.other': 'You are looking at the {n} offers you discarded.',

  'board.discarded.hint':
    'Tap the undo icon on any of them to bring it back to the list.',

  'board.discarded.back': 'Back',

  'board.feed': 'From your sources',

  'board.more': 'See more offers',

  'board.loadingMore': 'Loading more offers…',

  'board.prep.title': 'Get ready for your {label} interview',

  'board.prep.link': 'See the full {label} guide',

  'board.resources.title': 'Resources to practise {label}',

  'board.resources.link': 'See the {label} resources page',

  'states.loading': 'Loading offers',

  'states.empty.saved.title': "You haven't saved any offer yet",

  'states.empty.saved.hint':
    'Use the bookmark on each offer to build your list.',

  'states.empty.state.title': 'No public-sector calls match these filters',

  'states.empty.state.hidden':
    'It may be the industries or areas you hid in Preferences.',

  'states.empty.state.hint':
    'Uruguay Concursa posts in batches: try without filters or come back in a few days.',

  'states.empty.similar.title': 'No offer matches your preferences',

  'states.empty.similar.hint':
    'Adjust your preferences in the header or turn off “Only similar”.',

  'states.empty.title': 'No offers match these filters',

  'states.empty.hidden.one':
    'Careful: you have 1 hidden industry or area in Preferences.',

  'states.empty.hidden.other':
    'Careful: you have {n} hidden industries or areas in Preferences.',

  'states.empty.hint': 'Try widening the search or removing filters.',

  'states.error.title': "Couldn't load the offers",

  'states.error.market': "Couldn't load the market stats",

  'states.error.retry': 'Try again',

  'states.error.unknown': 'Unknown error',

  'list.backToTop': 'Back to top',

  'card.match': 'For you',

  'card.save': 'Save offer',

  'card.unsave': 'Remove from saved',

  'card.dismiss': 'Hide offer',

  'card.restore': 'Restore offer',

  'card.describe': 'See description and tips',

  'card.worked': 'You worked here',

  'card.tracking': 'In follow-up',

  'card.compose': 'Write a message',

  'card.apply': 'Apply',

  'card.viewPost': 'See the post',
  'card.featuredHint':
    'This job shows first because it is featured. Inside each group, the order is the usual one.',

  'card.emailFromSite': 'Company email · {email} (found on their site)',

  'card.emailFromSiteDomain':
    'Company email · {email} (found on their site · {detail})',

  'card.emailFromOffer': 'Company email · {email} (found on the post)',

  'card.emailLine': 'Company email · {email}',

  'card.companyQuestionsOne': 'This company asks 1 question',

  'card.companyQuestionsMany': 'This company asks {count} questions',

  'card.asked': 'Did you end up applying?',

  'card.askedYes': 'Yes, keep following',

  'card.askedNo': 'Not yet',

  'card.chip.filter': 'See offers like this',

  'card.chip.prefer': 'Prioritize this tag',

  'card.chip.unprefer': 'Remove from priorities',

  'card.education.meets': 'You meet the education level asked for',

  'card.education.missing':
    'It asks for more education than you entered in your profile',

  'card.noExperience': 'No experience',

  'employer.offersOne': '1 published offer',
  'employer.offersMany': '{count} published offers',
  'employer.loading': 'Loading…',
  'employer.close': 'Close',
  'employer.salaryTitle': 'Published salary',
  'employer.median': 'median',
  'employer.salaryRange': '{min} to {max}',
  'employer.noticeOne': '1 posting',
  'employer.notices': '{count} postings',
  'employer.rolesTitle': 'Most requested roles',
  'employer.categoriesTitle': 'Sectors',
  'employer.note':
    'That is what JobIt sees in its offers; there is no data about employees or the company outside the board.',
  'employer.publicPage': 'Company public page',
  'employer.searching': "Looking for this company's offers…",
  'employer.worked': 'I have worked here',
  'employer.workedAsk': 'Did you work here?',
  'employer.onlyOffers': 'See only its offers',

  'tracking.empty.title': "You're not following any application yet",

  'tracking.empty.hint':
    'When you hit “Apply” I ask whether you finally sent your CV, and the offer shows up here.',

  'tracking.empty.savedStrong': 'Saved',

  'tracking.empty.savedRest': ' are the ones you are thinking about;',

  'tracking.empty.trackingStrong': 'Follow-up',

  'tracking.empty.trackingRest':
    ' are the ones you already sent, with each status. An offer moves from one list to the other by itself when you apply.',

  'tracking.appliedOn': 'applied on {date}',

  'tracking.gone':
    'The post is no longer published. What we kept when you applied stays here.',

  'tracking.open': 'See the full offer',

  'tracking.apply': 'Open the post',

  'tracking.remove': 'Remove from follow-up',

  'tracking.notes': 'Notes and interviews',

  'tracking.practice': 'Practise',

  'tracking.confirm':
    'Removing the application deletes its {n} notes and interviews, with no copy. Remove it?',
  'applications.title': 'My applications',
  'applications.lead':
    'The ones you sent from JobIt with questions. What you wrote is encrypted on the server and deletes itself.',
  'applications.empty': 'You have not applied to any offer with questions yet.',
  'applications.loading': 'Loading…',
  'applications.error': 'Your applications could not be loaded.',
  'applications.login': 'Sign in to see your applications.',
  'applications.sentOn': 'Sent on {day}',
  'applications.open':
    'Kept while the offer is open and for 30 days after it closes.',
  'applications.until': 'Deleted after {day}.',
  'applications.kept': 'Conversation kept by both sides.',
  'applications.withdraw': 'Withdraw',
  'applications.withdrawSure': 'Confirm: deleted from the server',
  'applications.notices': 'Notices',
  'applications.discarded':
    'The company discarded your application to "{title}". It was deleted from the server.',
  'applications.dismiss': 'Got it',
  'applications.link': 'My applications with questions',
  'applications.exportMd': 'Download Markdown',
  'applications.printPdf': 'Print / save as PDF',
  'applications.exportError': 'The export could not be prepared.',
  'applications.conversation': 'Conversation',
  'applications.state': 'Status',
  'applications.localTitle': 'Your copy on this device',
  'applications.localHint':
    'An encrypted copy of your answers, only in this browser. The passphrase you chose when saving opens it; JobIt does not store it.',
  'applications.localPassphrase': 'Copy passphrase',
  'applications.localPassphraseRequired':
    'Write the passphrase to open your local copy.',
  'applications.localOpen': 'Open the copy',
  'applications.localEmpty': 'You have not saved any copy on this device yet.',
  'applications.localWrong':
    'That passphrase does not open the saved copy. Nothing was changed.',
  'applications.localUnavailable':
    'This browser has no encryption available (WebCrypto).',
  'conversation.title': 'Conversation',
  'conversation.loading': 'Loading the conversation…',
  'conversation.error': 'The conversation could not be loaded.',
  'conversation.empty': 'There are no messages in this conversation yet.',
  'conversation.you': 'You',
  'conversation.other': 'The other side',
  'conversation.placeholder': 'Write a message…',
  'conversation.send': 'Send',
  'conversation.propose': 'Propose keeping the conversation',
  'conversation.accept': 'Accept keeping the conversation',
  'conversation.decline': 'Decline the proposal',
  'conversation.retract': 'Withdraw my proposal',
  'conversation.cut': 'Cut and delete the conversation',
  'conversation.cutSure': 'Confirm: messages are deleted',
  'conversation.waiting':
    'You proposed keeping it and are waiting for the other side to accept.',
  'conversation.proposed': 'The other side proposed keeping it.',
  'conversation.keptNote':
    'Both sides agreed to keep it: it survives the 30-day purge.',
  'conversation.blocked': 'This conversation is blocked and takes no messages.',

  'followup.calendar.connectGoogle': 'Connect Google',
  'followup.calendar.connectOutlook': 'Connect Outlook',
  'followup.calendar.disconnect': 'Disconnect',
  'followup.calendar.connected': 'Connected with {provider}',
  'followup.calendar.addDirect': 'Create in {provider}',
  'followup.calendar.created': 'Created in your calendar.',
  'followup.calendar.expired': 'The connection expired: connect again.',
  'followup.calendar.forbidden':
    'The calendar refused to create it, without permission for that event.',
  'followup.calendar.network': 'Could not reach the calendar.',
  'followup.calendar.error': 'The event could not be created.',
  'followup.interview.edit': 'Edit the interview',
  'followup.interview.delete': 'Delete the interview',
  'followup.interview.editTitle': 'Edit interview',
  'followup.interview.newTitle': 'New interview',
  'followup.interview.add': 'Schedule interview',
  'followup.interview.dateLabel': 'Day',
  'followup.interview.timeLabel': 'Time',
  'followup.interview.placeLabel': 'Place',
  'followup.interview.placeHelp':
    'Address or room. If it is remote, leave it empty.',
  'followup.interview.linkLabel': 'Video call link',
  'followup.interview.linkPlaceholder': 'https://',
  'followup.interview.linkHelp':
    'Meet, Zoom, Teams. If it is in person, leave it empty.',
  'followup.interview.contactLabel': 'With whom',
  'followup.interview.contactHelp':
    'The name and role of the person interviewing you, to have at hand.',
  'followup.interview.pickDate': 'Choose the day.',
  'followup.interview.pickTime': 'Choose the time.',
  'followup.interview.invalidLink': 'The link has to start with https://.',
  'followup.interview.invalidValue': 'That is not a valid value.',
  'followup.interview.field.date': 'the day',
  'followup.interview.field.time': 'the time',
  'followup.interview.field.link': 'the link',
  'followup.interview.and': 'and',
  'followup.interview.missing': 'Missing {fields}.',
  'followup.interview.invalid': 'Check {fields}.',
  'followup.interview.goTo': 'Go to {field}',
  'followup.interview.save': 'Save interview',
  'followup.interview.joinCall': 'Join the video call',
  'followup.interview.addCalendar': 'Add to calendar',
  'followup.interview.downloaded':
    'The file was downloaded. Open it and it joins your calendar.',
  'followup.interview.icsHelp':
    'Downloads an .ics file, with a reminder the day before.',
  'followup.interview.deleteQuestion':
    'Delete this interview? This cannot be undone.',
  'followup.interview.empty':
    'No interviews yet. When they call, note the day and time here and take it to your calendar with a reminder the day before.',

  'followup.notes.emptyError': 'Write something before saving.',
  'followup.notes.save': 'Save note',
  'followup.notes.label': 'New note',
  'followup.notes.help': 'What they asked, who you spoke with, next steps.',
  'followup.notes.empty':
    'You have not written anything about this application yet. What you write stays here, to review before the next interview.',
  'followup.notes.saveEdit': 'Save changes',
  'followup.notes.editLabel': 'Edit note',
  'followup.notes.editAria': 'Edit the note',
  'followup.notes.deleteAria': 'Delete the note',
  'followup.notes.edited': '· edited on {date}',
  'followup.notes.deleteQuestion': 'Delete this note? This cannot be undone.',

  'followup.mail.tab': 'Replies',
  'followup.mail.title': 'Paste a reply',
  'followup.mail.hint':
    'Paste the full text of the email. The analysis is local, in your browser, with no generative AI: review the summary before saving.',
  'followup.mail.pasteLabel': 'Email text',
  'followup.mail.analyze': 'Analyse',
  'followup.mail.kind.rejection': 'Looks like a rejection',
  'followup.mail.kind.interview': 'Looks like an interview invitation',
  'followup.mail.kind.other': 'Unclassified',
  'followup.mail.summaryLabel': 'Summary (you can edit it)',

  'followup.mail.summaryMissing': 'Write a summary to save the reply.',
  'followup.mail.suggested': 'Suggested date: {when}',
  'followup.mail.save': 'Save reply',
  'followup.mail.createInterview': 'Create an interview with this date',
  'followup.mail.noteOnApplication': 'Note it on the application',
  'followup.mail.empty':
    'You have not pasted any reply for this application yet.',
  'followup.mail.delete': 'Delete this reply',
  'followup.mail.deleteQuestion': 'Delete this reply? This cannot be undone.',

  'confirm.yes': 'Yes, delete',

  'confirm.cancel': 'Cancel',

  'status.applied': 'Applied',

  'status.interview': 'In progress',

  'status.closed': 'Closed',

  'share.open': 'Share…',

  'share.link': 'Copy link',

  'share.whatsapp': 'Send on WhatsApp',

  'share.embed': 'Copy embed code',

  'share.linkCopied': 'Link copied',

  'share.embedCopied': 'Code copied',

  'share.failed': "Couldn't copy",

  'dates.today': 'today',

  'dates.yesterday': 'yesterday',

  'dates.daysAgo': '{n} days ago',

  'dates.weekAgo': 'a week ago',

  'dates.weeksAgo': '{n} weeks ago',

  'dates.monthAgo': 'a month ago',

  'dates.monthsAgo': '{n} months ago',

  'dates.closed': 'closed',

  'dates.closesToday': 'closes today',

  'dates.closesTomorrow': 'closes tomorrow',

  'dates.closesInDays': 'closes in {n} days',

  'dates.closesOn': 'closes {date}',

  'dates.opensOn': 'Opens on {date}',

  'salary.range': '{symbol} {min} to {max}',

  'dates.offers.one': '1 offer',

  'dates.offers.other': '{n} offers',

  'dates.years.one': '1 year',

  'dates.years.other': '{n} years',

  'reason.category': 'It is in {category}, your industry',

  'reason.department': 'It is in {department}, your area',

  'reason.mode': 'It is {mode}, as you prefer',

  'reason.levelWanted': 'It is {level} level, the one you want',

  'reason.jobType': 'It is the schedule you prefer',

  'reason.noExperience': 'It asks for no previous experience',

  'reason.experience': 'It asks for {asks} and you have {have}',

  'reason.experienceNone': 'It asks for {asks} and you have none',

  'reason.levelFit': 'It is {level} level, in line with your years',

  'reason.levelFar': 'It is {level} level and sits far from your years',

  'reason.education': 'It asks for {asks} and you have {yours}',

  'reason.educationShort': 'It asks for {asks} and you entered {yours}',

  'reason.skill.cv': 'It asks for {skill}, which is on your CV',

  'reason.skill.manual': 'It asks for {skill}, which you added to your profile',

  'reason.skillMissing': 'It asks for {skill} and you do not have it listed',

  'offer.close': 'Close',

  'offer.description': 'Description',

  'offer.requirements': 'Requirements',

  'offer.noDescription':
    "This offer doesn't have its description downloaded yet. It usually shows up in the next update; meanwhile you can open the original post.",

  'offer.prepare': 'To get ready',

  'offer.roleGuide': 'See the interview guide for this role',

  'offer.applications': 'Your applications',

  'offer.appliedCompany.one': 'You already applied to 1 role at {company}',

  'offer.appliedCompany.other': 'You already applied to {n} roles at {company}',

  'offer.appliedCategory.one': '1 application in {category}',

  'offer.appliedCategory.other': '{n} applications in {category}',

  'offer.source': 'Source: {source}',

  'offer.vacancies': '{n} openings',

  'offer.duplicates': '{n} repeated post',

  'offer.inTracking': "It's in your follow-up list.",

  'offer.askOnReturn': 'I ask you whether you applied when you come back.',

  'offer.perks': 'Perks',

  'offer.contact': 'Contact',

  'offer.matchHint': 'It asks for it and you have it in your profile',

  'offer.matchHintYou': 'It asks for it and you have it',

  'offer.practice.title': "You're already following it. Practise?",

  'offer.practice.loading':
    'Looking for exercises and questions for your industry…',

  'offer.practice.empty':
    "We don't have questions or exercises for this industry yet. When we do, they'll show up here and on the offer sheet.",

  'offer.practice.always':
    'Always show exercises when applying. You can also practise whenever you want from',

  'offer.practice.tracking': 'Follow-up',

  'offer.tips.heading': 'Before you apply',

  'offer.tips.exercises': 'To practise',

  'offer.tips.openResource': 'Open the resource',

  'offer.tips.faq': 'Frequently asked questions',

  'offer.commute.title': 'Getting there',

  'offer.commute.privacy':
    'Your location is only used in this browser to estimate distance, time and cost. It is not stored or sent to JobIt.',

  'offer.commute.fromHere': 'Calculate from my location',

  'offer.commute.locating': 'Finding your location…',

  'offer.commute.errorDenied':
    'The browser did not give permission to use your location. You can still open the directions from the links below.',

  'offer.commute.errorUnavailable':
    'We could not get your location right now. Try again or open the directions below.',

  'offer.commute.noGeo':
    "We don't have the exact point for this offer. Open the directions from the links below.",

  'offer.commute.bus': 'Bus',

  'offer.commute.car': 'Car',

  'offer.commute.taxi': 'Taxi',

  'offer.commute.bus.one': '~{minutes} min · 1 STM ticket · {cost}',

  'offer.commute.bus.other': '~{minutes} min · {n} STM tickets · {cost}',

  'offer.commute.carMeta': '~{minutes} min · {cost} in fuel',

  'offer.commute.taxiMeta': '~{minutes} min · {cost} (daytime fare)',

  'offer.commute.transitLink': 'Bus lines and schedule',

  'offer.commute.drivingLink': 'By car',

  'offer.commute.uberLink': 'Request an Uber',

  'offer.commute.fares':
    'Reference: STM ticket (1 hour) {bus} · daytime taxi {taxiFlag} flag drop + {taxiFicha} every 100 m · fuel {fuel}/L (8 L/100 km). Estimate for Montevideo; times are approximate.',

  'questions.title': "The company's questions",
  'questions.lead':
    'Read them before you apply. Searching offers and opening the original posting never ask for an account.',
  'questions.required': 'Required',
  'questions.yesNo': 'Yes or no',
  'questions.choice': 'Pick one option',
  'questions.text': 'Short answer',
  'questions.needYes': 'They ask for the answer to be "Yes".',
  'questions.needNo': 'They ask for the answer to be "No".',
  'questions.needOne': 'They ask for one of these: {list}.',
  'questions.account':
    'You need an account to apply from here. Going to the original posting does not need one.',
  'apply.title': 'Apply',
  'apply.yes': 'Yes',
  'apply.no': 'No',
  'apply.message': 'Message to the company (optional)',
  'apply.messageHint':
    'Up to {max} characters. Stored encrypted and deleted 30 days after the offer closes, or sooner if the company discards you.',
  'apply.send': 'Send application',
  'apply.sending': 'Sending…',
  'apply.unmet':
    'With that answer the company may discard your application. You can still send it.',
  'apply.missing': 'Answer the required questions to send.',
  'apply.sent': 'Application sent.',
  'apply.mine': 'See my applications',
  'apply.login':
    'Sign in or create your account from Settings to apply with these questions.',
  'apply.settings': 'Go to Settings',
  'apply.localTitle': 'Save a copy on this device',
  'apply.localHint':
    'It stays encrypted with a passphrase you choose, only in this browser. JobIt does not store that passphrase: if you forget it, the copy cannot be opened. It is not your account password (the app does not keep it after sign-in).',
  'apply.localPassphrase': 'Passphrase for the copy',
  'apply.localPassphraseRequired': 'Write a passphrase to save the local copy.',
  'apply.localSave': 'Save encrypted copy',
  'apply.localSaved': 'Copy saved on this device.',
  'apply.localSkip': 'Not now',
  'apply.localWrong':
    'That passphrase does not open the copy already saved. Nothing was changed.',
  'apply.localUnavailable':
    'This browser has no encryption available (WebCrypto).',

  'fit.headline.short': "You're missing something it asks for",

  'fit.unknownProfile':
    'Add your studies and experience in Profile and this starts telling you, on every offer, whether you reach what they ask for.',

  'fit.headline.okMatched':
    'You meet what can be checked, and it asks for things you have',

  'fit.headline.ok': 'You meet what can be checked',

  'fit.headline.unknownMatched': 'It asks for things you have in your profile',

  'fit.headline.unknown': 'Not enough data to tell whether you meet it',

  'fit.asks.noEducation': "You didn't enter your education level",

  'fit.years.none': "You didn't enter your years of experience",

  'fit.years.zero': 'You have no experience',

  'fit.years.some': 'You have {years}',

  'fit.asks.noExperience': 'It asks for no previous experience',

  'fit.asks.experience': '{years} of experience',

  'fit.gap':
    'It asks for {asks} and you entered {yours}. You can still apply: many posts list it as desirable.',

  'tips.noExperience':
    'They ask for no previous experience: list studies, courses and informal work, that is enough to get in.',

  'tips.experience.one':
    'They ask for 1 year of experience. If you are close, apply anyway and tell them the closest thing you did.',

  'tips.experience.other':
    'They ask for {n} years of experience. If you are close, apply anyway and tell them the closest thing you did.',

  'tips.requirements':
    'Repeat in your CV the same words they use in the requirements: many filters look for exact text.',

  'tips.fresh':
    'It was just posted. Applying today puts you among the first CVs.',

  'tips.old':
    'The offer is from {when}: it may be filled, do not get discouraged if they do not answer.',

  'tips.remote':
    'It is remote: state your availability and that you have a computer and stable internet.',

  'tips.hybrid':
    'It is hybrid: confirm you can be at the office on the days they ask.',

  'tips.schedule':
    'The schedule is {schedule}. Check that it works for you before sending your CV.',

  'tips.salary':
    'They publish the salary: if they ask what you expect, do not ask for less than that range.',

  'tips.noSalary':
    'They do not publish a salary for this {jobType}: go in with an expectation in mind just in case.',

  'tips.vacancies': 'There are {n} openings, so they usually answer faster.',

  'tips.duplicates':
    'The same search is posted on another portal: apply only once.',

  'tips.noCompany':
    'The post does not name the company: find out who is posting before giving personal details.',

  'tips.generic.pdf':
    'Send your CV as a PDF, with the role and your name in the subject.',

  'tips.generic.why':
    'Add two or three lines on why it interests you: almost nobody writes them.',

  'message.kind.formal': 'Formal',

  'message.kind.short': 'Short',

  'message.kind.first': 'First job',

  'message.panel.edit': 'Edit',

  'message.panel.preview': 'Preview',

  'message.panels': 'What to show',

  'message.section.edit': 'Write the message',

  'message.section.preview': 'Message preview',

  'message.copied': 'Message copied.',

  'message.copyFailed':
    "I couldn't copy it: select the text and copy it by hand.",

  'message.savedHere': 'Saved on this device.',

  'message.variant': 'Variant',

  'message.name': 'Your name',

  'message.namePlaceholder': 'How you want to sign',

  'message.nameMissing': 'Enter your name: that is what you sign with.',

  'message.attachments': 'What you attach',

  'message.attachmentsPlaceholder': 'my CV',

  'message.attachmentsHint':
    'Separate them with commas: they show up as attachments on the right.',

  'message.template': 'Template',

  'message.templateHint':
    'It fills itself in: you can use {nombre} {puesto} {empresa} {adjuntos} {idiomas} {links}.',

  'message.keep': 'Keep as my version',

  'message.restore': 'Back to the original',

  'message.questions.title': 'Company questions',

  'message.questions.hint':
    'Answer the required ones: they go at the end of the message.',

  'message.questions.required': 'required',

  'message.questions.missingOne': '1 required answer is missing.',

  'message.questions.missingMany': '{count} required answers are missing.',

  'message.fromSite': 'Found on their site',

  'message.fromSiteDomain': 'Found on their site · {detail}',

  'message.fromOffer': 'Found on the post',

  'message.fromCompany': 'Company email',

  'message.preview': 'Preview',

  'message.previewLead':
    'This is how it looks to whoever receives your application.',

  'message.to': 'To',

  'message.subject': 'Subject',

  'message.noEmail': 'The original post: you paste it there',

  'message.empty': 'The message is empty: write it on the left.',

  'message.attachmentsLabel': 'Attachments:',

  'message.send.mail': 'Send with my email',

  'message.send.copy': 'Copy and open the post',

  'message.send.missingName': 'Your name is missing before it can be sent.',

  'message.send.copyButton': 'Copy',

  'message.send.copySr': ' message',

  'message.status.noEmail':
    'No email on the post: it is copied and the post opens.',

  'message.status.long':
    'Too long for mail: copy it and paste it into an email.',

  'message.status.to': 'Going to {email}.',

  'message.hint.noEmail':
    'This post has no email: the message is copied and the post opens, where you paste it.',

  'message.hint.long':
    'It is too long to open in your mail app. Copy it and paste it into an email to {email}.',

  'message.hint.attachments':
    'You add the attachments in your mail: a mail link cannot carry them.',

  'message.back': 'Back to the offer',

  'message.backShort': 'Back',

  'message.close': 'Close',

  'perk.efectivo': 'Permanent contract',

  'perk.capacitacion': 'Paid training',

  'perk.crecimiento': 'Room to grow',

  'perk.salud': 'Health coverage',

  'perk.comisiones': 'Commissions or bonuses',

  'perk.flexible': 'Flexible hours',

  'perk.remoto': 'Remote or hybrid work',

  'perk.viaticos': 'Travel or transport',

  'perk.comida': 'Meals or canteen',

  'perk.beneficios': 'Extra benefits',

  'perk.estudio': 'Study support',

  'perk.sin-experiencia': 'No experience needed',

  'perk.capacita-sin-experiencia': 'They train you',

  'perk.buen-clima': 'Good work environment',

  'perk.estabilidad': 'Stable job',

  'perk.have': 'You have it: {label}',

  'svc.featured.label': 'Featured',

  'svc.featured.hint':
    'This service shows first because it is featured. Inside each group, the order is the usual one.',

  'svc.sort.recent': 'Newest',

  'svc.sort.rating': 'Best rated',

  'svc.sort.price': 'Cheapest',

  'svc.status.draft': 'Draft',

  'svc.status.pending': 'In review',

  'svc.status.published': 'Published',

  'svc.status.suspended': 'Suspended',

  'svc.style.individual': 'On your own',

  'svc.style.equipo': 'With a team',

  'svc.style.empresa': 'Company',

  'svc.response.mismo-dia': 'Answers the same day',

  'svc.response.48-horas': 'Answers within 48 hours',

  'svc.response.semana': 'Answers within the week',

  'svc.unit.hora': 'per hour',

  'svc.unit.jornada': 'per day',

  'svc.unit.semana': 'per week',

  'svc.unit.mes': 'per month',

  'svc.unit.proyecto': 'per project',

  'svc.unit.unidad': 'per unit',

  'svc.weekday.0': 'Sunday',

  'svc.weekday.1': 'Monday',

  'svc.weekday.2': 'Tuesday',

  'svc.weekday.3': 'Wednesday',

  'svc.weekday.4': 'Thursday',

  'svc.weekday.5': 'Friday',

  'svc.weekday.6': 'Saturday',

  'svc.report.spam': 'It is spam or advertising',

  'svc.report.enganoso': 'It misleads about what it offers',

  'svc.report.inapropiado': 'It has inappropriate content',

  'svc.report.no-es-un-servicio': 'It is not a service',

  'svc.report.done': 'Thanks: someone will take a look.',

  'svc.rating.1': 'Very bad',

  'svc.rating.2': 'Bad',

  'svc.rating.3': 'So-so',

  'svc.rating.4': 'Good',

  'svc.rating.5': 'Very good',

  'svc.price.from': 'from {price}',

  'svc.price.agree': 'Price to be agreed',

  'svc.price.fixed': 'Fixed price',

  'svc.price.reference':
    'The price is a reference: it is agreed with the person.',

  'svc.location.remote': 'Remote',

  'svc.hours.range': '{from} to {to}',

  'svc.count.one': '1 service',

  'svc.count.other': '{n} services',

  'svc.years.one': '1 year of experience',

  'svc.years.other': '{n} years of experience',

  'svc.rating.none': 'No ratings yet',

  'svc.rating.summary': '{average} out of {max}, {count} {opinions}',

  'svc.rating.opinion.one': 'review',

  'svc.rating.opinion.other': 'reviews',

  'svc.rating.pick': 'Pick a score',

  'svc.rating.stars.one': '{n} star: {label}',

  'svc.rating.stars.other': '{n} stars: {label}',

  'svc.rating.of': '{rating} out of {max}',

  'svc.list.lead':
    'What people offer to do: trades, classes, work on their own. It is reviewed before it goes live.',

  'svc.list.publish': 'Publish a service',

  'svc.list.logout': 'Sign out',

  'svc.list.count.showing': 'showing {n}',

  'svc.list.loading': 'Loading services',

  'svc.list.error': "Couldn't load the services",

  'svc.list.empty.title': 'No services yet',

  'svc.list.empty.hint':
    'The section just started. If you offer something, you can be the first.',

  'svc.list.emptyFiltered.title': 'No services match these filters',

  'svc.list.more': 'See more services',

  'svc.list.saved.pending':
    'It is in review. Once someone approves it, it shows in the list.',

  'svc.list.saved.published': 'It is published.',

  'svc.list.saved.draft':
    'It was kept as a draft: nobody sees it until you send it to review.',

  'svc.account.publish':
    'Publishing needs an account: that is what lets you come back and edit yours.',

  'svc.account.review':
    'Rating needs an account: that is what stops the same person from voting ten times.',

  'svc.filters.search': 'Search services',

  'svc.filters.placeholder':
    'Search by trade, skill or a word from the description',

  'svc.filters.clearSearch': 'Clear search',

  'svc.filters.price': 'Price',

  'svc.filters.currency': 'Limit currency',

  'svc.filters.rating': 'Rating',

  'svc.filters.sort': 'Sort',

  'svc.filters.department': 'Department',

  'svc.filters.mode': 'Work mode',

  'svc.filters.priceAny': 'Any price',

  'svc.filters.priceUpTo': 'Up to {price}',

  'svc.filters.pesos': 'In pesos',

  'svc.filters.dolares': 'In dollars',

  'svc.filters.ratingAny': 'Any rating',

  'svc.filters.rating3': '3 stars or more',

  'svc.filters.rating4': '4 stars or more',

  'svc.filters.rating45': '4 and a half or more',

  'svc.filters.rate':
    'Dollar prices are compared at $ {rate} per dollar. It is approximate and only for sorting: each service charges in the currency it published.',

  'svc.card.open': 'See the service',

  'svc.support.text':
    'Publishing on JobIt is free and does not sell your information. If you want, you can support the project. It gets you nothing in return: no badge, no place in the list.',

  'svc.support.cta': 'Support JobIt',

  'svc.embed.gone': 'This service is no longer available.',

  'svc.embed.search': 'Search JobIt',

  'svc.modal.report': 'Report',

  'svc.modal.close': 'Close',

  'svc.modal.what': 'What they do',

  'svc.modal.skills': 'Skills',

  'svc.modal.prices': 'Prices',

  'svc.modal.extras': 'Extras',

  'svc.modal.hours': 'Hours',

  'svc.modal.features': 'Details',

  'svc.modal.rating': 'Rating',

  'svc.modal.owner': 'Who offers it',

  'svc.modal.noContact':
    "JobIt does not keep the poster's contact details: whatever there is to write to them is on the sheet.",

  'svc.modal.publishedAt': 'Published on {date}',

  'svc.reviews.write': 'Rate this service',

  'svc.reviews.comment': 'Tell how it went (optional)',

  'svc.reviews.commentLabel': 'Tell how it went',

  'svc.reviews.save': 'Save the correction',

  'svc.reviews.publish': 'Publish rating',

  'svc.reviews.once': 'It can be corrected only once.',

  'svc.reviews.deleted': 'Deleted account',

  'svc.reviews.edited': 'corrected',

  'svc.reviews.own': 'yours',

  'svc.reviews.replyBy': 'Reply from {name}',

  'svc.reviews.edit': 'Correct',

  'svc.reviews.delete': 'Delete',

  'svc.reviews.reply': 'Reply',
  'svc.reviews.replyRequired': 'Write a reply first.',
  'svc.reviews.ratingRequired': 'Pick a rating from 1 to 5.',

  'svc.reviews.replyOnce': 'Reply once',

  'svc.reviews.replyLabel': 'Your reply',

  'svc.reviews.replyPlaceholder': 'Your side, just once.',

  'svc.reviews.reportAria': 'Report this rating',

  'svc.reviews.thanks': 'Thanks: your rating is in.',

  'svc.reviews.fixed': 'It was corrected.',

  'svc.reviews.deletedMine': 'You deleted your rating.',

  'svc.reviews.replied': 'Your reply is in.',

  'svc.reviews.loadError': "Couldn't load them",

  'svc.reviews.failed': "Couldn't do it, try again",

  'svc.reviews.hidden':
    "Moderation took your rating down, so it doesn't show on the sheet.",

  'svc.reviews.owner':
    'You cannot rate your own service. You can reply once to each review.',

  'svc.mine.title': 'What you published',

  'svc.mine.loading': 'Loading yours…',

  'svc.mine.new': 'Publish another',

  'svc.mine.full':
    'You reached the limit of {n} services per account. Delete one to publish another.',

  'svc.mine.empty': "You haven't published anything yet.",

  'svc.mine.featuredUntil': '{label} until {date}',

  'svc.mine.boost': 'Feature',

  'svc.mine.boostAria': 'Feature {title}',

  'svc.mine.edit': 'Edit {title}',

  'svc.mine.delete': 'Delete {title}',

  'svc.mine.metrics': 'Metrics',

  'svc.mine.metricsEmpty': 'No views or contacts yet in this period.',

  'svc.mine.metricsViews': '{n} views',

  'svc.mine.metricsContacts': '{n} contacts',

  'svc.form.newTitle': 'Publish a service',

  'svc.form.editTitle': 'Edit the service',

  'svc.form.lead':
    'Someone looks at what you send to review before it shows. Meanwhile you can keep it as a draft and go on later.',

  'svc.form.title': 'What you offer',

  'svc.form.titlePlaceholder': 'Electrician at your home',

  'svc.form.summary': 'In one line',

  'svc.form.summaryPlaceholder': 'Boards, sockets and lights the same day',

  'svc.form.description': 'Tell it in detail',

  'svc.form.descriptionPlaceholder':
    'What you do, how you work and what it includes.',

  'svc.form.category': 'Industry',

  'svc.form.department': 'Department',

  'svc.form.departmentAll': 'The whole country',

  'svc.form.city': 'City or neighbourhood',

  'svc.form.mode': 'Work mode',

  'svc.form.style': 'How you work',

  'svc.form.response': 'How long you take to answer',

  'svc.form.responseNone': 'Not saying',

  'svc.form.responseSameDay': 'The same day',

  'svc.form.response48': 'Within 48 hours',

  'svc.form.responseWeek': 'Within the week',

  'svc.form.experience': 'Years of experience',

  'svc.form.skills': 'Skills, separated by commas',

  'svc.form.skillsPlaceholder': 'Boards, lighting, home automation',

  'svc.form.prices': 'Prices',

  'svc.form.priceLabel': 'What it includes',

  'svc.form.priceBasePlaceholder': 'Hour of work',

  'svc.form.priceExtraPlaceholder': 'Trip outside the area',

  'svc.form.amount': 'Amount',

  'svc.form.currency': 'Currency',

  'svc.form.unit': 'Unit',

  'svc.form.unitNone': 'No unit',

  'svc.form.pesos': 'Pesos',

  'svc.form.dolares': 'Dollars',

  'svc.form.removePrice': 'Remove price',

  'svc.form.addPrice': 'Add price',

  'svc.form.addExtra': 'Add extra',

  'svc.form.fixed': 'The price is fixed, not a reference',

  'svc.form.hours': 'Hours',

  'svc.form.day': 'Day',

  'svc.form.from': 'From',

  'svc.form.to': 'To',

  'svc.form.removeHour': 'Remove hours',

  'svc.form.addDay': 'Add day',

  'svc.form.availability': 'Note about availability',

  'svc.form.availabilityPlaceholder':
    'Outside those hours, urgent jobs cost more.',

  'svc.form.submit': 'Send to review',

  'svc.form.draft': 'Save draft',

  'svc.form.cancel': 'Cancel',

  'ai.providerFallback': 'an AI provider',
  'ai.thirdPartyFallback': 'a third party',
  'ai.faq.title': 'Ask {company}',
  'ai.faq.intro':
    'An assistant answers with what {company} published, without making things up. Your question goes to {who} to build the answer. It is not stored or added to your data.',
  'ai.faq.accept': 'I understand {provider} processes my question.',
  'ai.faq.ownKey':
    'You are using your own {provider} key, kept only in this browser.',
  'ai.faq.placeholder': 'What do you want to know about the job?',
  'ai.faq.send': 'Ask',
  'ai.faq.sources': 'From: {sources}',
  'ai.faq.credit':
    'Automatic answer from {who}. It can be wrong: when in doubt, confirm with the company.',
  'ai.faq.failed': 'It could not answer.',
  'ai.draft.description': 'Draft the description',
  'ai.draft.requirements': 'Suggest requirements',
  'ai.draft.intro':
    'When you ask for a draft, the job and the details you filled in go to {who}. You review it before using it.',
  'ai.draft.inactive':
    'AI tools are part of the company AI plan, which is not active today.',
  'ai.draft.needTitle': 'Write the job title first.',
  'ai.draft.empty': 'No similar postings with requirements to suggest from.',
  'ai.draft.truncated':
    'The text was cut for length: review it before using it.',
  'ai.draft.sources': 'From: {sources}',
  'ai.draft.use': 'Use this text',
  'ai.draft.discard': 'Discard',
  'ai.error.notConfigured': 'The AI tools are not configured yet.',
  'ai.error.noPlan': 'Your company does not have an active AI plan.',
  'ai.error.dailyLimit': 'Your company reached the daily limit of this tool.',
  'ai.error.providerFailed':
    'The AI provider failed or took too long. Try again in a while.',
  'ai.error.keyNoEncryption':
    'The key cannot be stored: the server encryption key is missing.',
  'ai.error.keyInvalid': 'The key does not have a valid format.',
  'ai.video.title': 'Job video',
  'ai.video.intro':
    'A short script of the posting, read aloud. You generate it, review it, listen to the voice and only then it gets published.',
  'ai.video.noScript':
    'There is no script yet. Generating one publishes nothing.',
  'ai.video.generateScript': 'Generate script',
  'ai.video.regenerateScript': 'Regenerate the script',
  'ai.video.narration': 'What the voice says',
  'ai.video.editHint':
    'If you change a narration, the audio is deleted and the video is unpublished.',
  'ai.video.invalidated':
    'You saved script changes: the previous audio was deleted and must be generated again.',
  'ai.video.saveScript': 'Save changes',
  'ai.video.generateAudio': 'Generate the voice',
  'ai.video.regenerateAudio': 'Regenerate the voice',
  'ai.video.listen': 'Listen before publishing',
  'ai.video.needAudio': 'Generate the audio and listen to it first.',
  'ai.video.publish': 'Publish video',
  'ai.video.unpublish': 'Unpublish',
  'ai.video.published': 'Published',
  'ai.video.remove': 'Delete video',
  'ai.video.models': 'Script: {text} · Voice: {voice}',
  'ai.video.voiceModel': 'Voice: {model}',
  'ai.video.publicNote':
    'Video put together by the company from what the posting says.',
  'ai.key.title': 'Own AI keys',
  'ai.key.description':
    'Your company can use its own Anthropic key for text and ElevenLabs key for voice instead of JobIt’s. It is stored encrypted and never shown again.',
  'ai.key.textLabel': 'Text key (Anthropic)',
  'ai.key.voiceLabel': 'Voice key (ElevenLabs)',
  'ai.key.placeholder': 'New key',
  'ai.key.save': 'Save key',
  'ai.key.remove': 'Remove key',
  'ai.key.stored': 'An own key is stored.',
  'ai.key.notStored': 'No own key is stored.',
  'ai.key.usingOwn': 'In use: your own key ({model})',
  'ai.key.usingPlatform': 'In use: JobIt’s key ({model})',
  'ai.key.unavailable': 'No provider configured.',
  'ai.key.planInactive':
    'Using the tools requires an active AI plan, even with your own key.',
  'ai.key.saved': 'Key saved.',
  'ai.key.removed': 'Key removed.',
  'page.back': 'Back to the offers',

  'help.title': 'Help',

  'help.lead':
    'JobIt gathers job offers from Uruguay in one place and sorts them by what you are looking for. None of this needs memorising: it is here when you need it.',

  'help.search.title': 'How to search',

  'help.search.body':
    'Type what you are looking for in the search box (role, company, city or a word from the description) and add filters with the buttons. The two combine: the filter narrows and the text searches.',

  'help.shortcuts.title': 'Search shortcuts',

  'help.shortcuts.body':
    'If you know them, you can type them straight in, mixed with each other and with the text. For example',

  'help.sections.title': 'The sections',

  'help.sections.offers': 'Offers',

  'help.sections.offersWhat':
    'Everything published, filterable by industry, area and more. The “Public sector” filter leaves only Uruguay Concursa public calls, by closing date.',

  'help.sections.services': 'Services',

  'help.sections.servicesWhat':
    'Work by project, for whoever offers what they know how to do.',

  'help.sections.saved': 'Saved',

  'help.sections.savedWhat':
    'What you marked to think about. It is not applying. The “Follow-up” tab brings what you already sent, with the status of each application.',

  'help.sections.market': 'Market',

  'help.sections.marketWhat':
    'The whole board in numbers: roles, salaries and areas.',

  'help.sections.news': 'News',

  'help.sections.newsWhat':
    'The bell up top: what is recent and fits you, and the closings coming up.',

  'help.sections.profile': 'Profile',

  'help.sections.profileWhat':
    'The preferences button up top: your studies, your CV, how the list is sorted, your account and erasing it all.',

  'help.privacy.title': 'What is kept and where',

  'help.privacy.body':
    'Your preferences, saved offers, applications and profile live in this browser, not on our servers. If you create an account and turn syncing on, that data also travels encrypted so you have it in another browser; turning it off deletes it.',

  'help.privacy.stats':
    'The rest that goes out is anonymous usage statistics, carrying nothing that identifies you.',

  'help.privacy.policy': 'Privacy policy',

  'help.privacy.terms': 'Terms',

  'help.beta.title': 'JobIt is in beta',
  'help.beta.body':
    'Everything on this page works and keeps being sharpened with the people using it. If something breaks or is missing, tell us: that is what improves the app fastest.',

  'help.install.title': 'Install it as an app',
  'help.install.body':
    'JobIt installs from the browser and stays with its own icon, without the address bar. On Android or on a computer, pick "Install app" in the browser menu; on iPhone or iPad, Share → "Add to Home Screen".',
  'help.install.button': 'Install JobIt',
  'help.install.ios':
    'On iPhone and iPad you install it from Share → "Add to Home Screen".',

  'help.contact.title': 'Contact',

  'help.contact.body':
    'If something is broken, an offer is outdated or you want to publish, write to us at',

  'help.contact.more':
    'No account or form needed. If it is about an offer, send the link: that is enough.',

  'account.loading': 'Loading your account…',

  'account.onlyServer':
    'This account is the only part of the panel that lives on the server; everything else stays in this browser. We keep the minimum and you can erase it all whenever you want.',

  'account.forPublish': 'To publish',

  'account.forPublishHint':
    'Publishing services needs an account: a handle, your display name and a password. Email is optional and only used to recover it.',

  'account.create': 'Create account',

  'account.enter': 'Sign in',

  'account.confirm': 'Confirm',

  'account.recover': 'Recover',

  'account.save': 'Save',

  'account.enable': 'Turn on',

  'account.disable': 'Turn off',

  'account.deleteAll': 'Delete everything',

  'account.codesKept': 'I saved them',

  'account.noAccess': "Can't sign in?",

  'account.noAccessHint':
    'If you lost your password, a recovery code gets you in. Without an email there is no other way to recover the account.',

  'account.lostAccess': 'I lost access',

  'account.since': 'account since {date}',

  'account.totpOn': '2FA on',

  'account.totpOff': 'No 2FA',

  'account.serverData': 'Data kept on the server',

  'account.row.handle': 'Handle',

  'account.row.name': 'Display name',

  'account.row.email': 'Recovery email',

  'account.row.totp': 'Second step (TOTP)',

  'account.row.codes': 'Recovery codes',

  'account.row.created': 'Created',

  'account.loaded': 'Set',

  'account.notLoaded': 'Not set',

  'account.enabled': 'On',

  'account.disabled': 'Off',

  'account.codesLeft': '{n} unused',

  'account.privacyNote':
    'The IP and the user agent are never stored. Of each session we only keep the browser, the system and the country, and it goes when the session closes. Dates carry the day and never the hour. The email and the second-step key are encrypted.',

  'account.security': 'Security and access',

  'account.changePassword': 'Change password',

  'account.changeEmail': 'Change email',

  'account.addEmail': 'Add email',

  'account.totpDisable': 'Turn off the second step',

  'account.totpEnable': 'Turn on the second step',

  'account.logout': 'Sign out',

  'account.sync': 'Syncing',

  'account.syncBefore':
    'Carry my data across browsers. It keeps in your account what you marked, your applications, your preferences and your profile, so you have them in any browser you sign in from. On the server it goes',

  'account.syncCipher': 'encrypted',

  'account.syncAfter': ', and turning it off deletes it.',

  'account.danger': 'Danger zone',

  'account.dangerBody':
    'Deleting the account takes your user, your sessions, your codes and whatever you published off the server. It cannot be undone.',

  'account.delete': 'Delete my account',

  'account.export': 'Download my account data',

  'account.policy': 'Privacy policy',

  'account.terms.accept': 'I have read and accept the',

  'account.terms.terms': 'Terms',

  'account.terms.and': 'and the',

  'account.terms.privacy': 'Privacy Policy',

  'account.terms.missing':
    'To create the account you need to accept the Terms and the Privacy Policy.',

  'account.view.register.title': 'Create account',

  'account.view.register.hint':
    'We keep the minimum: a handle, your display name and a password.',

  'account.view.login.title': 'Sign in',

  'account.view.login.hint': 'With your handle and your password.',

  'account.view.totp.title': 'Second step',

  'account.view.totp.hint':
    'Enter the six-digit code from your authenticator app.',

  'account.view.recover.title': 'Recover access',

  'account.view.recover.hint':
    'With your handle and one of the recovery codes you saved.',

  'account.view.codes.title': 'Your recovery codes',

  'account.view.codes.hint':
    'They are shown only once. Keep them somewhere safe.',

  'account.view.password.title': 'Change password',

  'account.view.password.hint': 'Changing it needs the current one.',

  'account.view.email.title': 'Recovery email',

  'account.view.email.hint':
    'Only used to recover the account. It travels encrypted to the server.',

  'account.view.totpOn.title': 'Turn on the second step',

  'account.view.totpOn.hint':
    'Scan the code with your authenticator app and confirm with the code it shows you.',

  'account.view.totpOff.title': 'Turn off the second step',

  'account.view.totpOff.hint':
    'It asks for your password. Afterwards you can sign in with just that.',

  'account.view.export.title': 'Download my account data',

  'account.view.export.hint':
    'A JSON file with what the server keeps about your account.',

  'account.view.delete.title': 'Delete my account',

  'account.view.delete.hint': 'It is really deleted and cannot be undone.',

  'account.field.handle': 'Handle',

  'account.field.handleRegister': 'Handle (your sign-in name)',

  'account.field.visibleName': 'Display name (how people will see you)',

  'account.field.handleHint':
    'The handle is your sign-in name: unique and with an @. The display name is what people see.',

  'account.field.password': 'Password',

  'account.field.repeat': 'Repeat the password',

  'account.field.recoveryCode': 'recovery code',

  'account.field.emailRegister': 'Email (optional, for recovery)',

  'account.field.passwordMismatch': 'The passwords do not match.',

  'account.forgot': 'I forgot my password or my handle',

  'account.codesHint':
    'Each one gets you in once, if you lose your password. They are not shown again.',

  'account.field.currentPassword': 'current password',

  'account.field.newPassword': 'new password',

  'account.field.email': 'email',

  'account.emailReplace': 'Adding a new one replaces the previous one.',

  'account.emailOnlyCodes':
    'Without an email, the recovery codes stay the only way back in.',

  'account.scan':
    'Scan this code with your authenticator app and then enter the code it shows you.',

  'account.cantScan': "Can't scan? Add this key by hand:",

  'account.otpauth': 'See the otpauth link',

  'account.generating': 'Generating your key…',

  'account.field.yourPassword': 'your password',

  'account.exportBody':
    'It includes your account and email, your devices, what you synced, your services and reviews, your applications with their conversations, and the feedback you sent. It does not include passwords or codes. What lives only in this browser is downloaded from your profile. Keep it somewhere safe: it is not encrypted.',

  'account.deleteBody':
    'Your account, your sessions, your recovery codes and everything you published on the server are deleted. What you saved in this browser is untouched.',

  'account.deleteConfirm': 'I understand it cannot be undone',

  'account.busy': 'One moment…',

  'account.download': 'Download',

  'account.copy': 'Copy',

  'account.back': 'Back',

  'account.close': 'Close',

  'account.file.title': 'JobIt — recovery codes',

  'account.file.account': 'Account: @{handle}',

  'account.file.line1': 'Each code gets you in once if you lose your password.',

  'account.file.line2':
    'They are not shown again: keep this file somewhere safe.',

  'account.minChars': 'At least {n} characters.',

  'account.rule.length': 'At least {n} characters',

  'account.rule.classes':
    'Upper and lower case, numbers or symbols (two kinds)',

  'account.rule.noCi': 'No Uruguayan ID number',

  'account.rule.noDate': 'No dates (no birthdays)',

  'account.rule.noPersonal': 'No company name or email local part',

  'account.rule.noCommon': 'Not among the most used passwords',

  'account.strength.weak': 'weak',

  'account.strength.fair': 'fair',

  'account.strength.good': 'good',

  'account.strength.strong': 'strong',

  'account.panel.codesTitle': 'Save these codes',

  'account.panel.codesHint':
    'They are the only way back in if you lose your password. They are shown only once: from here on only their fingerprint remains.',

  'account.panel.register': 'Create your account',

  'account.panel.totp': 'Second step',

  'account.panel.recover': 'Recover the account',

  'account.panel.login': 'Sign in to your account',

  'account.panel.code': 'Code',

  'account.panel.codeHint': 'The six digits from your authenticator app.',

  'account.panel.user': 'Username',

  'account.panel.userHint':
    '3 to 24 letters, numbers or dashes. It is what shows next to your service.',

  'account.panel.name': 'Display name',

  'account.panel.recoveryCode': 'Recovery code',

  'account.panel.recoveryHint':
    'One of the ones shown only once, when the account was created.',

  'account.panel.email': 'Email',

  'account.panel.emailHint':
    'Optional, and only to recover the account. Without an email the recovery codes are the only way back: if you lose them, the account is gone.',

  'account.panel.haveAccount': 'I already have an account',

  'account.panel.noAccount': "I don't have an account",

  'account.panel.backToLogin': 'Back to sign in',

  'account.panel.lostPassword': 'I lost my password',

  'account.qr.aria': 'QR code for the authenticator app',

  'account.qr.expand': 'Enlarge the QR code',

  'account.qr.collapse': 'Enlarged QR code',

  'account.devices.title': 'Devices signed in',

  'account.devices.hint':
    'Every browser where you signed in to your account. We keep the browser, the system and the country, never the IP or the user agent, and it is deleted when the session closes.',

  'account.devices.loading': 'Looking for your devices…',

  'account.devices.sort': 'Sort by',

  'account.devices.sort.lastSeen': 'Last used',

  'account.devices.sort.created': 'Signed in',

  'account.devices.sort.name': 'Name',

  'account.devices.sort.browser': 'Browser',

  'account.devices.sort.country': 'Country',

  'account.devices.current': 'This device',

  'account.devices.unknown': 'Unidentified device',

  'account.devices.created': 'Signed in on {date}',

  'account.devices.lastSeen': 'Last used: {date}',

  'account.devices.rename': 'Give it a name',

  'account.devices.renameField': 'Device name',

  'account.devices.renameHint':
    'Optional: something like "my phone" or "work PC".',

  'account.devices.renameSave': 'Save name',

  'account.devices.revoke': 'Sign out',

  'account.devices.revokeOthers': 'Sign out all other sessions',

  'account.devices.revokedOthers': 'Sessions closed: {n}',

  'account.devices.alone': 'Only this device is signed in.',

  'account.emailState.verified': 'Confirmed',

  'account.emailState.pending': 'Needs confirming',

  'account.confirmEmail': 'Confirm email',

  'account.view.emailCode.title': 'Confirm your email',

  'account.view.emailCode.hint':
    'We sent a six-digit code to that address. It expires in 15 minutes.',

  'account.field.emailCode': 'six-digit code',

  'account.emailNotice':
    'Until you confirm it, the email is not used for anything.',

  'account.emailResend': 'Send the code again',

  'account.emailResent': 'We sent you a new code.',
  'panel.area.ai': 'AI',

  'panel.area.emails': 'Emails',

  'panel.area.identity': 'Identity',

  'panel.area.image': 'Branding',

  'panel.area.members': 'Members',

  'panel.area.privacy': 'Privacy',

  'panel.area.security': 'Security',

  'panel.area.socials': 'Social',

  'panel.areas': 'Company sections',

  'panel.cancel': 'Cancel',

  'panel.company.approved': 'Approved',

  'panel.company.pending': 'Pending approval',

  'panel.company.pendingShort': 'Pending',

  'panel.company.suspended': 'Suspended',

  'panel.confirm': 'Confirm',

  'panel.continue': 'Continue',

  'panel.delete': 'Delete',

  'panel.desc.bold': '**bold**',

  'panel.desc.empty': "You haven't written anything yet.",

  'panel.desc.forLists': 'for lists,',

  'panel.desc.format': 'Format:',

  'panel.desc.heading': '## Heading',

  'panel.desc.item': '- item',

  'panel.desc.keepWriting': 'Keep writing',

  'panel.desc.links': 'Links are made automatically.',

  'panel.desc.preview': 'Preview',

  'panel.desc.previewOf': 'Preview: {label}',

  'panel.done': 'Done',

  'panel.email.billing': 'Billing',

  'panel.email.billingHint': 'Where invoices reach you.',

  'panel.email.contact': 'Contact',

  'panel.email.contactHint':
    'The first one people see. It can be the same as at signup.',

  'panel.email.recovery': 'Recovery',

  'panel.email.recoveryHint':
    'The backup one to recover the account if you lose access.',

  'panel.email.support': 'Support',

  'panel.email.supportHint': 'The one people write to when they need help.',

  'panel.emails.hint':
    'Each one has a different job. They are confirmed by email: until verified, the panel flags it.',

  'panel.emails.placeholder': 'email@company.com',

  'panel.emails.remove': 'Remove {kind}',

  'panel.emails.resend': 'Resend',

  'panel.emails.sent': 'Done. Check that inbox.',

  'panel.emails.title': 'Emails',

  'panel.emails.unverified': 'Unverified',

  'panel.emails.verified': 'Verified',

  'panel.failed': 'something went wrong',

  'panel.form.applyUrl': 'https://… link to apply',

  'panel.form.city': 'City or neighborhood',

  'panel.form.closes': 'Closes',

  'panel.form.create': 'Create draft',

  'panel.form.department': 'Department',

  'panel.form.description': 'Job description',

  'panel.form.new': 'New posting',

  'panel.form.noExperience': 'No experience required',

  'panel.form.requirements': 'Requirements',

  'panel.form.requirementsHint': 'Requirements (optional)',

  'panel.form.salaryMax': 'Salary up to',

  'panel.form.salaryMin': 'Salary from',

  'panel.form.save': 'Save changes',

  'panel.form.title': 'Role',

  'panel.form.titleMissing': 'The offer needs a role.',

  'panel.identity.description':
    'The name, the phone with its country and the site. The site is verified by DNS so it is really yours.',

  'panel.identity.brandColorCurrent': 'Current color {color}',

  'panel.identity.brandColor': 'Brand color',

  'panel.identity.brandColorHex': 'Brand color hexadecimal',

  'panel.identity.brandColorHue': 'Hue',

  'panel.identity.brandColorHueValue': 'Hue {hue}°',

  'panel.identity.brandColorError':
    'The color goes as #rrggbb, for example #2196f3, or empty.',

  'panel.identity.brandColorHelp':
    'The background of your directory card when you have no banner. With no color it uses the neutral background.',

  'panel.identity.brandColorPreview': 'Preview of your card',

  'panel.identity.brandColorSaturationValueLabel': 'Saturation and brightness',

  'panel.identity.brandColorSaturationValue':
    'Saturation {saturation}%, brightness {value}%',

  'panel.identity.brandColorSuggested': 'Your brand colors',

  'panel.identity.brandColorSwatch': 'Use color {color}',

  'panel.identity.brandColorNoneLabel': 'No brand color',

  'panel.identity.brandColorOpen': 'Choose a brand color',

  'panel.identity.brandColorNone': 'No color',

  'panel.identity.highlights': 'Featured projects or products',

  'panel.identity.highlightsError':
    'Up to 3 highlights, 1 to 24 characters each.',

  'panel.identity.highlightsRemove': 'Remove {item}',

  'panel.identity.highlightsPlaceholder':
    'Type a highlight and press Enter or a comma',

  'panel.identity.highlightsHelp':
    'If you leave it empty, your directory card shows your open offers instead.',

  'panel.identity.name': 'Name',

  'panel.identity.nameError': "Enter the company's name.",

  'panel.identity.phoneError': 'The number only takes digits and separators.',

  'panel.identity.size': 'Size',

  'panel.identity.size1': '1 person',

  'panel.identity.size1000': 'Over 1000 people',

  'panel.identity.size2': '2 to 10 people',

  'panel.identity.size11': '11 to 50 people',

  'panel.identity.size51': '51 to 200 people',

  'panel.identity.size201': '201 to 1000 people',

  'panel.identity.sizeNone': 'Not specified',

  'panel.identity.tagline': 'Tagline',

  'panel.identity.taglineError': 'The tagline goes up to 60 characters.',

  'panel.identity.taglineHelp':
    'A short line about the company, for your directory card. If it stays empty, the industry and department are shown.',

  'panel.identity.websiteError': 'It has to be a full address, with https://.',

  'panel.image.banner': 'Banner',

  'panel.image.change': 'Change',

  'panel.image.description':
    "The company's logo and banner. They are saved on upload. PNG, JPG, WEBP or GIF, up to 8 MB for the logo and 15 MB for the banner. They are resized automatically and published without location data.",

  'panel.image.logo': 'Logo',

  'panel.image.logoAt': 'Logo at {size} pixels',

  'panel.image.removeBanner': 'Remove the banner',

  'panel.image.removeLogo': 'Remove the logo',

  'panel.image.sizes': 'This is how it looks at each size:',

  'panel.image.upload': 'Upload',

  'panel.jobType.fullTime': 'Full time',

  'panel.jobType.internship': 'Internship',

  'panel.jobType.partTime': 'Part time',

  'panel.leave': 'Sign out',

  'panel.vis.visible': 'Visible',
  'panel.vis.visibleHint':
    'Your page and your offers show in the directory and on the board.',
  'panel.vis.domain': 'Hidden: domain not verified',
  'panel.vis.domainHint':
    'Publish your site’s TXT record (Company › Identity) and verify it to go public.',
  'panel.vis.totp': 'Hidden: 2FA missing',
  'panel.vis.totpHint':
    'Turn on the second step in Company › Security to go public.',
  'panel.vis.pending': 'Pending approval',
  'panel.vis.pendingHint':
    'We review each account by hand. Until then your offers stay as drafts.',
  'panel.vis.suspended': 'Suspended',
  'panel.vis.suspendedHint':
    'The account is suspended and does not show publicly. Write to us to review it.',

  'panel.level.entry': 'Junior',

  'panel.level.mid': 'Mid level',

  'panel.level.none': 'No level set',

  'panel.level.senior': 'Senior',

  'panel.loading': 'Loading…',

  'panel.codes.copied': 'Codes copied.',

  'panel.codes.copy': 'Copy',

  'panel.codes.download': 'Download (.txt)',

  'panel.codes.fileName': 'backup-codes.txt',

  'panel.codes.print': 'Print',

  'panel.login.back': 'Back',

  'panel.login.badEmail': "That email doesn't look valid.",

  'panel.login.code': 'Code',

  'panel.login.codes':
    'Save these recovery codes: they let you sign in once if you lose your phone. They are not shown again.',

  'panel.login.codesSaved': "I've saved them, enter",

  'panel.login.dupEmail': 'That email already has a registered company.',

  'panel.login.dupWebsite': 'That website already has a registered company.',

  'panel.login.dupRecover': 'Is it yours? Recover access',

  'panel.login.enterPanel': 'Go to the panel',

  'panel.login.noTotpBody':
    'This server does not have two-step verification enabled yet, so your company is not visible and cannot publish offers. As soon as it is available, the panel will offer to enable it.',

  'panel.login.noTotpTitle': 'Your company was created, unpublished',

  'panel.login.offline': 'No connection: it will send when it returns.',

  'panel.login.strength': 'Password strength: {level}',

  'panel.login.verifyDomainHint':
    'Before your company becomes visible, verify your site domain with the TXT record shown in the panel, under Identity.',

  'panel.login.companyName': 'Company name',

  'panel.login.create': 'Create the account',

  'panel.login.fieldMissing': 'This field is still empty.',

  'panel.login.forgot': 'I forgot my password or lost my second step',

  'panel.login.generating': 'Generating your key…',

  'panel.login.goBack': 'Go back',

  'panel.login.hasAccount': 'I already have an account',

  'panel.login.hint.codes': 'Your recovery codes.',

  'panel.login.hint.login':
    'Sign in to manage your postings and see how they do.',

  'panel.login.hint.recover':
    'With a recovery code, or we send you a link to the recovery email.',

  'panel.login.hint.register':
    "Create your company's account. The signup stays pending until we approve it.",

  'panel.login.hint.sent': 'Check your inbox.',

  'panel.login.hint.setup':
    'Turn on the second step. It is required for company accounts.',

  'panel.login.hint.totp':
    'Your account has a second step: besides the password you need this code.',

  'panel.login.identifier': 'Email or name in the URL',

  'panel.login.intro':
    'In your company panel you publish offers, see the applications you receive, and track how they perform, with their metrics.',

  'panel.login.linkSent':
    'If that company has a verified recovery email, a link to choose a new password will arrive. It expires in 30 minutes.',

  'panel.login.minimum': 'At least {n} characters.',

  'panel.login.missingSummary': 'Missing:',

  'panel.login.next': 'Next',

  'panel.login.noAccount': 'No account yet? Sign up',

  'panel.login.phone': 'Phone (optional)',

  'panel.login.recoverByCode': 'With a backup code',

  'panel.login.recoverByEmail': 'No code? By email',

  'panel.login.recoverEmailHint':
    'We send a link to that email so you can choose a new password. The account needs a verified recovery email.',

  'panel.login.recoverLead':
    'With a backup code you sign in directly; without one, we send a link to the recovery email.',

  'panel.login.recoverOr': 'or',

  'panel.login.recoverTitle': 'Recover access',

  'panel.login.resetMissingSummary': 'Still needed:',

  'panel.login.recovery': 'Recovery email (optional)',

  'panel.login.recoveryCode': 'Recovery code',

  'panel.login.recoveryHint':
    'A backup for the contact one. We send you a link to confirm it.',

  'panel.login.sendLink': 'Send me a link to the recovery email',

  'panel.login.stepOf': 'Step {n} of {total}: {section}',

  'panel.login.steps': 'Signup steps',

  'panel.login.submit.close': 'Close',

  'panel.login.submit.codes': 'Enter',

  'panel.login.submit.login': 'Sign in',

  'panel.login.submit.recover': 'Recover with the code',

  'panel.login.submit.setup': 'Turn on and enter',

  'panel.login.submit.totp': 'Confirm',

  'panel.login.title': 'Company panel',

  'panel.login.totpCode':
    'Enter the six-digit code from your authenticator app.',

  'panel.login.totpRequired':
    'The second step is required. Scan the code with your authenticator app.',

  'panel.login.weakPassword': "The password doesn't meet the minimums.",

  'panel.login.website': 'Website (optional)',

  'panel.members.add': 'Assign',

  'panel.members.empty': 'Nobody assigned yet.',

  'panel.members.hint':
    'Which JobIt people are part of your company. They show on the profile; being here does not let them into the panel or let them post.',

  'panel.members.placeholder': 'JobIt @handle',

  'panel.members.remove': 'Remove {name}',

  'panel.members.title': 'Members',

  'panel.metrics.alerts':
    'Email alerts: we tell you if an offer spikes in views and nobody leaves for the original posting, or if it goes a week without a visit.',

  'panel.metrics.alertsNoEmail':
    'You have no verified email: without one we cannot reach you.',

  'panel.metrics.alertsOff': 'Turn alerts off',

  'panel.metrics.alertsOn': 'Turn alerts on',

  'panel.metrics.applies': 'Applications',

  'panel.metrics.appliesHint': 'Confirmed applications',

  'panel.metrics.before': 'Before: {n} · nothing to compare against',

  'panel.metrics.byCategory': 'By category',

  'panel.metrics.byOffer': 'By posting',

  'panel.metrics.chart': 'Views, clicks and applications per day',

  'panel.metrics.clicks': 'Clicks out',

  'panel.metrics.clicksHint': 'Clicks to the original posting',

  'panel.metrics.days': '{n} days',

  'panel.metrics.emptyActivity': 'No activity in this window.',

  'panel.metrics.emptyWindow': 'No activity in this window yet.',

  'panel.metrics.funnel': 'Funnel: views → clicks out → applications',

  'panel.metrics.funnelHint':
    'The percentage is the share that moved to the next step. A click is leaving for the original posting; an application counts only if the person confirms they sent it, so it is a floor and not a total.',

  'panel.metrics.keywords': 'Keywords from your postings',

  'panel.metrics.keywordsHint':
    'The skills your postings name. They are what the recommender uses to bring you people looking for what you offer.',

  'panel.metrics.mostApplied': 'Most applications',

  'panel.metrics.mostViewed': 'Your most viewed roles',

  'panel.metrics.noApplies': 'No applications in this window yet.',

  'panel.metrics.noBefore': 'No data for the previous period',

  'panel.metrics.noBeforeRange':
    'There is no recorded activity between {from} and {to}, so there is no change to show.',

  'panel.metrics.noSearches': 'No searches recorded in this window yet.',

  'panel.metrics.noViews': 'No views in this window yet.',

  'panel.metrics.offersOne': '{n} offer',

  'panel.metrics.offersOther': '{n} offers',

  'panel.metrics.perDay': 'Activity per day',

  'panel.metrics.previousValue': '(before {n})',

  'panel.metrics.privacy':
    'These numbers are aggregate counters —per offer and per day— and anonymous searches: they say how many times, never who. They come from the same anonymous stats send the person can turn off, so they are a sample of whoever keeps it on.',

  'panel.metrics.published': 'Published',

  'panel.metrics.searched': 'Most searched roles on JobIt',

  'panel.metrics.views': 'Views',

  'panel.metrics.viewsBefore': 'views before',

  'panel.metrics.viewsHint': 'Views of the listing',

  'panel.offer.archived': 'Archived',

  'panel.offer.draft': 'Draft',

  'panel.offer.published': 'Published',

  'panel.offers.all': 'All',

  'panel.offers.archive': 'Archive',

  'panel.offers.backToDraft': 'Back to draft',

  'panel.offers.edit': 'Edit',

  'panel.offers.empty': "You haven't posted anything yet.",

  'panel.offers.emptyFilter': 'Nothing in that state.',

  'panel.offers.noExperience': 'no experience',

  'panel.offers.notApproved': "Your company isn't approved yet",

  'panel.offers.publish': 'Publish',
  'panel.offers.questions': 'Questions',
  'panel.offers.applications': 'Applications',
  'panel.offers.boost': 'Feature for {days} days ($ {price})',
  'panel.offers.featuredUntil': 'Featured until {date}',
  'panel.apps.intro':
    'Discarding deletes the application from the server and notifies the person. Answers are stored encrypted until 30 days after the offer closes.',
  'panel.apps.any': 'Any',
  'panel.apps.emptyFilter': 'Nobody answered that way.',
  'panel.apps.empty': 'Nobody has applied from JobIt yet.',
  'panel.apps.discardPicked': 'Discard selected ({n})',
  'panel.apps.discardPickedSure': 'Confirm: discard {n}',
  'panel.apps.discardUnmet': 'Discard those that do not meet ({n})',
  'panel.apps.discardUnmetSure': 'Confirm: discard those that do not meet',
  'panel.apps.unmetSuffix': ' · does not meet',
  'panel.apps.loadError': 'Could not be loaded.',
  'panel.apps.discardError': 'Could not be discarded.',
  'panel.q.title': 'Questions and requirements',
  'panel.q.intro':
    'Job seekers see them before applying. An answer that discards is a requirement: it lets you filter without reading one by one.',
  'panel.q.typeLabel': 'Question type',
  'panel.q.typeYesNo': 'Yes / No',
  'panel.q.typeChoice': 'Choice',
  'panel.q.typeText': 'Short text',
  'panel.q.removeQuestion': 'Remove question',
  'panel.q.questionPlaceholder': 'The question',
  'panel.q.optionPlaceholder': 'Option {n}',
  'panel.q.discards': 'Discards',
  'panel.q.removeOption': 'Remove option',
  'panel.q.addOption': 'Option',
  'panel.q.discardIf': 'Discards if answered',
  'panel.q.nothing': 'Nothing',
  'panel.q.addQuestion': 'Add question',
  'panel.q.save': 'Save questions',
  'panel.q.saved': 'Saved.',
  'panel.q.failed': 'could not',

  'panel.offers.salaryFrom': 'from {value}',

  'panel.offers.salaryRange': '{from} to {to}',

  'panel.offers.salaryUpTo': 'up to {value}',

  'panel.pending':
    'Your account is pending approval. You can load your offers as drafts and they will go to the board as soon as we approve it.',

  'panel.phone.country': 'Phone country',

  'panel.phone.noMatch': 'No country by that name.',

  'panel.phone.search': 'Search country',

  'panel.phone.searchPlaceholder': 'Search country…',

  'panel.privacy.description':
    "What shows on the company's public profile. What you turn off is not published, even if it is loaded.",

  'panel.privacy.email': 'Contact email',

  'panel.privacy.emailHint': "The company's public email.",

  'panel.privacy.members': 'Members',

  'panel.privacy.membersHint': 'Which JobIt people are part of the company.',

  'panel.privacy.phone': 'Phone',

  'panel.privacy.phoneHint': 'The contact number.',

  'panel.privacy.website': 'Website',

  'panel.privacy.websiteHint': 'Only if the domain is verified.',

  'panel.qr.expand': 'Enlarge the QR code',

  'panel.qr.expanded': 'Enlarged QR code',

  'panel.qr.label': 'QR code for the authenticator app',

  'panel.register.contacto': 'Contact',

  'panel.register.contactoHint':
    'Where we write to you to let you know when the signup is approved.',

  'panel.register.empresa': 'Company',

  'panel.register.empresaHint': "Your company's name and where to find it.",

  'panel.register.seguridad': 'Security',

  'panel.register.seguridadHint':
    'The password you will use to enter the panel.',

  'panel.remote.hybrid': 'Hybrid',

  'panel.remote.onSite': 'On site',

  'panel.remote.remote': 'Remote',

  'panel.reset.failed': 'could not be changed',

  'panel.reset.hint':
    'With the new password you will have to turn on the second step again.',

  'panel.reset.submit': 'Save and enter',

  'panel.reset.title': 'Choose a new password',

  'panel.route.otherCompany':
    'This address belongs to another company: we brought you to yours.',

  'panel.url': 'https://…',

  'panel.save': 'Save',

  'panel.save.error': "Couldn't save.",

  'panel.save.pending': 'Offline. It will save when the connection returns.',

  'panel.save.retry': 'Retry',

  'panel.save.saving': 'Saving…',

  'panel.saved': 'Saved.',

  'panel.security.noTotpBody':
    'The server does not have two-step verification enabled yet: your company is not visible and cannot publish offers until it is active. You will be offered to enable it as soon as the server supports it.',

  'panel.security.noTotpTitle': 'Two-step verification is not enabled',

  'panel.security.appCode': 'App code (2FA)',

  'panel.security.codes':
    'Save these recovery codes. They are not shown again.',

  'panel.security.confirmPassword': 'Confirm with your password',

  'panel.security.deactivate.after':
    ' to choose a new password and sign back in. It expires in 30 minutes.',

  'panel.security.deactivate.afterEmails': ': it is the only door back.',

  'panel.security.deactivate.before':
    'The account is deactivated. We sent a link to',

  'panel.security.deactivate.beforeEmails':
    'To deactivate the account first load and verify a recovery email in the section',

  'panel.security.deactivate.description':
    'Turns off the account and its postings until you recover it through the backup email. It deletes nothing: you can come back whenever you want.',

  'panel.security.deactivate.submit': 'Deactivate the account',

  'panel.security.deactivate.title': 'Deactivate account',

  'panel.security.deactivate.warning':
    'Your postings stop showing and you will not be able to enter until you recover the account.',

  'panel.security.enterAgain': 'Sign in again',

  'panel.security.lockdown.description':
    'If you think someone else has access, sign out on every device and renew your recovery codes.',

  'panel.security.lockdown.done':
    'The session was closed on every device, this one included. Sign back in with your password and your second step.',

  'panel.security.lockdown.open': 'Sign out on every device',

  'panel.security.lockdown.submit': 'Close everything and renew codes',

  'panel.security.lockdown.title': 'Sessions and emergency (lockdown)',

  'panel.security.password.change': 'Change password',

  'panel.security.password.current': 'Current password',

  'panel.security.password.description':
    'To change it you need your current password, the code from your authenticator app and a code we send to the verified email.',

  'panel.security.password.done': 'Password changed.',

  'panel.security.password.emailCode': 'Email code',

  'panel.security.password.mismatch': "The passwords don't match.",

  'panel.security.password.next': 'New password',

  'panel.security.password.repeat': 'Repeat the new password',

  'panel.security.password.resend': 'Resend',

  'panel.security.password.sendCode': 'Send code',

  'panel.security.password.sentHint':
    "It goes to the company's first verified email.",

  'panel.security.password.sentTo': 'Code sent to {email}.',

  'panel.security.password.title': 'Password',

  'panel.security.passwordLabel': 'Password',

  'panel.security.totp.active': 'second step is on',

  'panel.security.totp.after':
    'and it is required. You have {n} unused recovery codes left.',

  'panel.security.totp.before': 'The',

  'panel.security.totp.change': 'Change 2FA',

  'panel.security.totp.confirm': 'Confirm change',

  'panel.security.totp.description':
    'The code from your authenticator app. Change it if you want to move it to another phone or think someone else has it.',

  'panel.security.totp.done':
    'Second step changed. Sessions on the other devices were closed and your recovery codes were renewed.',

  'panel.security.totp.manual': "Can't scan? Enter this key by hand:",

  'panel.security.totp.newCode': 'Code from the new app',

  'panel.security.totp.off': 'The second step is not on for this account yet.',

  'panel.security.totp.scan':
    'Scan the code with your authenticator app and enter the six digits to confirm the change. The old code keeps working until you confirm.',

  'panel.security.totp.title': 'Second step (2FA)',

  'panel.service.draft': 'Draft',

  'panel.service.pending': 'Waiting',

  'panel.service.published': 'Published',

  'panel.service.suspended': 'Suspended',

  'panel.socials.description':
    'Enter the username or the full link, it makes no difference: we work out which one it is and build the address.',

  'panel.socials.placeholder': '{network}: username or link',

  'panel.socials.title': 'Social networks',

  'panel.tab.account': 'Company',

  'panel.tab.metrics': 'Summary',

  'panel.tab.offers': 'Postings',

  'panel.verify.billing': 'Billing email verified.',

  'panel.verify.contact': 'Contact email verified.',

  'panel.verify.error':
    "We couldn't verify the email: the link expired or is not valid.",

  'panel.verify.ok': 'Email verified.',

  'panel.verify.recovery': 'Recovery email verified.',

  'panel.verify.support': 'Support email verified.',

  'panel.verifyDomain.after':
    '. The site stays verified as long as the record exists; it is checked again every 24 hours.',

  'panel.verifyDomain.before': 'Load this TXT record in the DNS of',

  'panel.verifyDomain.check': 'Verify now',

  'panel.verifyDomain.copy': 'Copy the value',

  'panel.verifyDomain.name': 'Name',

  'panel.verifyDomain.notFound': "We didn't find the record.",

  'panel.verifyDomain.ok': 'Done: the domain is verified.',

  'panel.verifyDomain.notPublic':
    'Until it is verified, your company is not public: it does not appear in the directory, has no public page and cannot publish offers.',

  'panel.verifyDomain.value': 'Value',

  'panel.verifyDomain.verified': 'Domain verified',

  'admin.admins.cancel': 'Cancel',
  'admin.admins.copied': 'Copied',
  'admin.admins.copy': 'Copy',
  'admin.admins.created': 'Created {date}',
  'admin.admins.hint':
    'Who can sign in to the panel. Each account has its own password and its own second step. An invitation link works once and expires after 48 hours.',
  'admin.admins.invite': 'Create invitation link',
  'admin.admins.inviteExpires': 'Expires on {date} (UTC) and works once.',
  'admin.admins.inviteLink': 'Invitation link',
  'admin.admins.inviteReady':
    'Link created. It is shown only once: copy it now and send it to the person you are inviting.',
  'admin.admins.invitedBy': 'invited by {name}',
  'admin.admins.revoke': 'Revoke',
  'admin.admins.revokeConfirm':
    'Revoking closes all of their sessions and that account cannot sign in again. This cannot be undone.',
  'admin.admins.revokeYes': 'Yes, revoke',
  'admin.admins.revoked': 'Revoked on {date}',
  'admin.admins.title': 'Admins',
  'admin.admins.you': 'you',
  'admin.company.add': 'Add company',

  'admin.company.approve': 'Approve',

  'admin.company.create': 'Create',

  'admin.company.email': 'Email',

  'admin.company.name': 'Name',

  'admin.company.notes': 'Internal notes',

  'admin.company.pendingHint': 'It enters as pending',

  'admin.company.saveNote': 'Save note',

  'admin.company.site': 'Site',

  'admin.company.website': 'https://company.com',

  'admin.company.websiteLabel': 'Website',

  'admin.company.suspend': 'Suspend',

  'admin.count': '{n} companies',

  'admin.countOne': '1 company',

  'admin.empty': 'No companies yet. Add the first one.',

  'admin.emptyFilter': 'Nothing matches that.',

  'admin.form.invalidCode': 'The code has six digits.',
  'admin.form.invalidPassword': 'The password needs at least 10 characters.',
  'admin.form.missing': 'This field is required.',
  'admin.form.summaryInvalid': 'Needs fixing:',
  'admin.form.summaryMissing': 'Still to fill in:',
  'admin.gsc.clicks': 'Clicks',

  'admin.gsc.empty': 'Google has not returned queries for {from} to {to} yet.',

  'admin.gsc.failed': 'could not be read',

  'admin.gsc.hint':
    'Queries that led to JobIt from Google Search Console. Optional.',

  'admin.gsc.impressions': 'Impr.',

  'admin.gsc.off':
    'Off. It is turned on with GSC_SITE_URL and GSC_SERVICE_ACCOUNT_FILE in api/.env; the guide is in docs/search-console.md.',

  'admin.gsc.position': 'Pos.',

  'admin.gsc.ctr': 'CTR',

  'admin.gsc.query': 'Query',

  'admin.gsc.pagesTitle': 'Pages',

  'admin.gsc.page': 'Page',

  'admin.gsc.title': 'Google searches',

  'admin.gsc.totals':
    '{from} to {to} · {clicks} clicks and {impressions} impressions across the {rows} queries above.',

  'admin.invite.hint':
    'Choose your username and password and set up the second step. The link works only once.',
  'admin.invite.invalid':
    'This link is not valid or has expired. Ask the person who invited you for a new one.',
  'admin.invite.title': 'You have been invited to the panel',
  'admin.invite.toLogin': 'Go to sign in',
  'admin.login.back': 'Back',
  'admin.login.code': 'Six-digit code',
  'admin.login.codeHint':
    'Open your authenticator app and type the current code.',
  'admin.login.failed': 'could not sign in',

  'admin.login.hint': 'Company administration. Nothing here is public.',

  'admin.login.next': 'Continue',
  'admin.login.password': 'Password',

  'admin.login.submit': 'Sign in',

  'admin.login.title': 'JobIt panel',

  'admin.login.username': 'Username',
  'admin.offer.stuck':
    "The company isn't approved, so this does not go to the board.",

  'admin.offers.approveFirst': 'Approve a company first',

  'admin.offers.company': 'Company…',

  'admin.offers.create': 'Create',

  'admin.offers.draftHint': 'It is born as a draft',

  'admin.offers.empty': 'No own offers yet.',

  'admin.offers.noCompany':
    'Approve a company and you will be able to post offers for it.',

  'admin.offers.publish': 'Post an offer',

  'admin.search': 'Search',

  'admin.services.approve': 'Approve',

  'admin.services.autoRejected':
    'The filter sent it back to draft on its own. It can still be approved.',

  'admin.services.deleted': 'deleted account',

  'admin.services.demote': 'Take down',

  'admin.services.edited': ' · edited',

  'admin.services.empty': 'There is nothing to review.',

  'admin.services.extra': 'Extra: ',

  'admin.services.flagged': '{n} reported ratings',

  'admin.services.flaggedOne': 'One reported rating',

  'admin.services.keep': 'Keep it',

  'admin.services.noText': 'No text: it is just the score.',

  'admin.services.reject': 'Reject',

  'admin.services.reply': 'Replied: {text}',

  'admin.services.reported': '{n} with reports',

  'admin.services.reviewHint':
    'Taking it down removes it from the average. Keeping it only closes the report.',

  'admin.services.waiting': '{n} services waiting',

  'admin.services.waitingOne': '1 service waiting',

  'admin.boosts.lead':
    'Featured by hand, not charged yet: appearing earlier in the list, always labelled. A feature expires on its own on the day its row says.',

  'admin.boosts.empty': 'There are no published services to feature.',

  'admin.boosts.activeTitle': 'Featured now',

  'admin.boosts.activeEmpty': 'None right now.',

  'admin.boosts.allTitle': 'Published services',

  'admin.boosts.until': 'until {date}',

  'admin.boosts.days': 'Feature days',

  'admin.boosts.daysOption': '{n} days',

  'admin.boosts.grant': 'Feature',

  'admin.boosts.extend': 'Extend',

  'admin.boosts.revoke': 'Remove',

  'admin.boosts.revokeAria': 'Remove the feature from {title}',
  'admin.boosts.services': 'Services',
  'admin.boosts.offers': 'Jobs',
  'admin.boosts.offersEmpty': 'There are no published jobs to feature.',
  'admin.boosts.offersAll': 'Published jobs',

  'admin.treg.lead':
    'Premium plan for user accounts: a higher quota for Treg’s shared key. Until payments exist it is granted by hand; it expires on its own by date.',
  'admin.treg.handle': 'Account handle',
  'admin.treg.handlePlaceholder': 'faku',
  'admin.treg.days': 'Plan days',
  'admin.treg.grant': 'Grant plan',
  'admin.treg.until': 'until {date}',
  'admin.treg.activeTitle': 'Active plans',
  'admin.treg.activeEmpty': 'None right now.',
  'admin.treg.expiredTitle': 'Expired plans',
  'admin.treg.revoke': 'Remove',
  'admin.treg.revokeAria': 'Remove the plan from {handle}',
  'admin.treg.empty': 'No plans granted yet.',
  'admin.treg.invalid': 'Type an account handle',

  'admin.setup.finish': 'Create the account',
  'admin.setup.hint':
    'There are no administrators yet. To claim the panel you have to prove you have access to the server.',
  'admin.setup.manual': 'Or enter this key by hand in the app:',
  'admin.setup.notReady':
    'The panel is off: the server is missing JOBIT_SECRET_KEY_FILE. Without the encryption key nobody can sign in or set it up.',
  'admin.setup.password': 'Choose a password',
  'admin.setup.passwordHint':
    'At least 10 characters, with more than one kind (upper case, lower case, digits or symbols).',
  'admin.setup.proof': 'Server token or legacy password',
  'admin.setup.proofHint':
    'The token is in the admin-setup.token file, next to the database. On a deployment that already had a panel, the ADMIN_PASSWORD_HASH password also works.',
  'admin.setup.qrHint':
    'Scan the QR with your authenticator app and type the code. The account is created only once the code is confirmed.',
  'admin.setup.start': 'Continue',
  'admin.setup.title': 'First setup',
  'admin.setup.username': 'Choose a username',
  'admin.tab.admins': 'Admins',
  'admin.changelog.lead':
    'Every version, including the internal ones that never show in public.',
  'admin.tab.changelog': 'Changelog',
  'admin.tab.companies': 'Companies',

  'admin.tab.featured': 'Featured',
  'admin.tab.feedback': 'Feedback',

  'admin.tab.metrics': 'Metrics',

  'admin.tab.offers': 'Offers',

  'admin.tab.services': 'Services',

  'admin.tab.treg': 'Treg',

  'admin.tab.usage': 'Usage',
  'admin.feedback.lead':
    'What people using the app report: bugs, ideas or anything else.',
  'admin.feedback.empty': 'No feedback yet.',
  'admin.feedback.loading': 'Loading feedback…',
  'admin.feedback.refresh': 'Refresh',
  'admin.feedback.failed': 'Could not load feedback.',
  'admin.feedback.open': 'Open',
  'admin.feedback.resolved': 'Resolved',
  'admin.feedback.times': '{count} times',
  'admin.feedback.reports': 'See {count} reports',
  'admin.feedback.resolve': 'Mark resolved',
  'admin.feedback.reopen': 'Reopen',
  'admin.feedback.status.open': 'Open',
  'admin.feedback.status.in_progress': 'In progress',
  'admin.feedback.status.resolved': 'Resolved',
  'admin.feedback.status.dismissed': 'Dismissed',
  'admin.feedback.changeStatus': 'Change status',
  'admin.feedback.columnEmpty': 'No reports.',
  'admin.feedback.boardLabel': 'Feedback board by status',
  'admin.feedback.userStatus.active': 'Active account',
  'admin.feedback.userStatus.suspended': 'Suspended account',
  'admin.feedback.userStatus.unknown': 'Account in another state',
  'admin.feedback.tab.report': 'Report',
  'admin.feedback.tab.context': 'Context',
  'admin.feedback.tab.person': 'Person',
  'admin.feedback.tab.comments': 'Comments',
  'admin.feedback.detailSections': 'Report sections',
  'admin.feedback.contextEmpty': 'No extra context.',
  'admin.feedback.screenshotZoom': 'Enlarge screenshot',
  'admin.feedback.screenshotClose': 'Close screenshot',
  'admin.feedback.kind.bug': 'Problem',
  'admin.feedback.kind.idea': 'Idea',
  'admin.feedback.kind.other': 'Other',
  'admin.feedback.kind.report': 'Content',
  'admin.feedback.contact': 'Contact',
  'admin.feedback.url': 'Page',
  'admin.feedback.element': 'Marked element',
  'admin.feedback.openDetail': 'Open',
  'admin.feedback.close': 'Close',
  'admin.feedback.detailTitle': 'Report details',
  'admin.feedback.profile': 'Profile',
  'admin.feedback.anonymous': 'Anonymous report',
  'admin.feedback.anonymousHint':
    'The person was not signed in when reporting.',
  'admin.feedback.userLabel': 'User',
  'admin.feedback.displayName': 'Name',
  'admin.feedback.statusLabel': 'Status',
  'admin.feedback.accountCreated': 'Account created',
  'admin.feedback.email': 'Email',
  'admin.feedback.emailVerified': 'Verified',
  'admin.feedback.emailNotVerified': 'Not verified',
  'admin.feedback.hasEmail': 'Email on file',
  'admin.feedback.noEmail': 'No email on file',
  'admin.feedback.twoFactor': 'Two-step verification',
  'admin.feedback.twoFactorOn': 'On',
  'admin.feedback.twoFactorOff': 'Off',
  'admin.feedback.activity': 'Activity',
  'admin.feedback.lastSeen': 'Last active',
  'admin.feedback.neverSeen': 'No recorded activity',
  'admin.feedback.devices': 'Devices',
  'admin.feedback.deviceEmpty': 'No registered devices.',
  'admin.feedback.services': 'Services',
  'admin.feedback.servicesCount': '{published} of {total} published',
  'admin.feedback.reviews': 'Reviews',
  'admin.feedback.applications': 'Applications',
  'admin.feedback.feedbackSent': 'Reports sent',
  'admin.feedback.syncedAt': 'Data synced',
  'admin.feedback.notSynced': 'Not synced',
  'admin.feedback.context': 'Context',
  'admin.feedback.pageTitle': 'Page title',
  'admin.feedback.viewport': 'Screen',
  'admin.feedback.viewportSize': '{width}×{height}',
  'admin.feedback.scroll': 'Scroll',
  'admin.feedback.scrollPosition': '{x}, {y}',
  'admin.feedback.actions': 'Recent actions',
  'admin.feedback.actionsEmpty': 'No recorded actions.',
  'admin.feedback.selector': 'Selector',
  'admin.feedback.role': 'Role',
  'admin.feedback.tag': 'Tag',
  'admin.feedback.elementText': 'Text',
  'admin.feedback.rect': 'Rectangle',
  'admin.feedback.screenshot': 'Screenshot',
  'admin.feedback.screenshotAlt': 'Screenshot sent with the report',
  'admin.feedback.screenshotEmpty': 'No screenshot.',
  'admin.feedback.screenshotOpen': 'Tap the screenshot to view it full size.',
  'admin.feedback.comments': 'Comments',
  'admin.feedback.commentsCount': '{count} comments',
  'admin.feedback.commentsCountOne': '1 comment',
  'admin.feedback.commentsCountMany': '{count} comments',
  'admin.feedback.commentsEmpty': 'No comments yet.',
  'admin.feedback.commentLabel': 'Add a comment',
  'admin.feedback.commentPlaceholder': 'Write a comment for the team…',
  'admin.feedback.commentSend': 'Send comment',
  'admin.feedback.commentSending': 'Sending…',
  'admin.feedback.commentEmptyError': 'Write a comment before sending.',
  'admin.feedback.commentFailed': 'Could not send the comment.',

  'admin.title': 'JobIt · Panel',

  'admin.usage.activity': 'Activity',

  'admin.usage.activityNote':
    'One band per count; hover a day to see its numbers.',

  'admin.usage.applications': 'Applications',

  'admin.usage.applies': 'Apply clicks',

  'admin.usage.categories': 'Categories applied to',

  'admin.usage.categoriesNote': 'The category of the offer that was clicked.',

  'admin.usage.channels': 'Contact channels',

  'admin.usage.channelsEmpty': 'No contacts.',

  'admin.usage.channelsNote': 'How people get in touch, never who.',

  'admin.usage.closed': 'Closed',

  'admin.usage.dayTitle':
    '{day} · {summaries} summaries · {searches} searches · {applies} apply',

  'admin.usage.demand': 'Categories in most demand',

  'admin.usage.demandNote': 'Searches, views and contacts per category.',

  'admin.usage.education': 'Education level',

  'admin.usage.educationEmpty': 'Nobody loaded their level.',

  'admin.usage.educationNote': 'What whoever sent the summary loaded.',

  'admin.usage.empty': 'No results',

  'admin.usage.emptyRoles': 'Searches without results',

  'admin.usage.emptyRolesEmpty': 'Every search returned something.',

  'admin.usage.emptyRolesNote':
    "What is searched for and the board doesn't have.",

  'admin.usage.filter.category': 'Category',

  'admin.usage.filter.days': 'Age',

  'admin.usage.filter.department': 'Department',

  'admin.usage.filter.jobType': 'Schedule',

  'admin.usage.filter.level': 'Level',

  'admin.usage.filter.noExperience': 'No experience',

  'admin.usage.filter.q': 'Text',

  'admin.usage.filter.remote': 'Work mode',

  'admin.usage.filter.salary': 'Salary',

  'admin.usage.filter.sort': 'Order',

  'admin.usage.filter.source': 'Source',

  'admin.usage.filters': 'Filters used',

  'admin.usage.filtersEmpty': 'Nobody filtered yet.',

  'admin.usage.filtersNote': 'Which ones are used, never with what value.',

  'admin.usage.interviews': 'Interviews',

  'admin.usage.jobs': 'Most clicked offers',

  'admin.usage.jobsEmpty': 'No apply clicks.',

  'admin.usage.jobsNote': 'How many times the original posting was opened.',

  'admin.usage.notLoaded': 'Not loaded',

  'admin.usage.nothing': 'Nothing yet.',

  'admin.usage.ofTotal': 'of {n}',

  'admin.usage.privacy':
    'It comes from stats.jsonl and events.jsonl, written without an identifier and with the day and never the time: they are counted rows, not people.',

  'admin.usage.quiet':
    'Nothing has arrived in this window yet. It fills by itself when someone uses the app with the stats switch on.',

  'admin.usage.refresh': 'Refresh',

  'admin.usage.roles': 'What people search for',

  'admin.usage.rolesEmpty': 'Nobody searched yet.',

  'admin.usage.rolesNote': 'The role that names what was typed.',

  'admin.usage.saved': 'Saved',

  'admin.usage.searches': 'Searches',

  'admin.usage.sections': 'Most viewed sections',

  'admin.usage.sectionsEmpty': 'Nobody opened sections yet.',

  'admin.usage.sectionsNote':
    'Which main section was opened, no URL or filters.',

  'admin.usage.serviceContacted': 'Contacted',

  'admin.usage.serviceContacts': '{n} contacts',

  'admin.usage.servicePublished': 'Published',

  'admin.usage.serviceSearches': 'Service searches',

  'admin.usage.serviceViewed': 'Viewed',

  'admin.usage.serviceViews': '{n} views',

  'admin.usage.sources': 'Sources',

  'admin.usage.sourcesEmpty': 'Nobody saved offers yet.',

  'admin.usage.sourcesNote': 'The sources of what was saved.',

  'admin.usage.summaries': 'Daily summaries',

  'admin.usage.summariesNote': 'one per browser per day',

  'admin.usage.top': 'Most viewed services',

  'admin.usage.topEmpty': 'None got visits.',

  'admin.usage.topNote': 'By contacts and then by views.',

  'admin.usage.tracking.apply': 'Apply',

  'admin.usage.unmet': 'Categories without services',

  'admin.usage.unmetEmpty': 'Every searched category has services.',

  'admin.metrics.offers': 'Offers',
  'admin.metrics.offersActive': 'Active offers today',
  'admin.metrics.offersNew': 'New in range',
  'admin.metrics.newPerDay': 'New per day',
  'admin.metrics.bySource': 'By source',
  'admin.metrics.byCategory': 'By category',
  'admin.metrics.byDepartment': 'By department',
  'admin.metrics.noExperience': 'No experience required',
  'admin.metrics.withSalary': 'With published salary',
  'admin.metrics.salaryMedian': 'Median salary (range midpoint)',
  'admin.metrics.companies': 'Companies',
  'admin.metrics.companiesTotal': 'In the directory',
  'admin.metrics.withAccount': 'With a panel account',
  'admin.metrics.directoryOnly': 'Directory only',
  'admin.metrics.verifiedDomain': 'With verified domain',
  'admin.metrics.publishedByCompanies': 'Own published offers',
  'admin.metrics.newCompanies': 'New companies in range',
  'admin.metrics.demand': 'Demand',
  'admin.metrics.method':
    'Events per day, no unique users: JobIt does not identify people, so nobody can count how many there were.',
  'admin.metrics.offerViews': 'Offer views',
  'admin.metrics.offerClicks': 'Clicks to the original posting',
  'admin.metrics.confirmedApplies': 'Confirmed applications',
  'admin.metrics.topRoles': 'Most searched roles',
  'admin.metrics.topCategories': 'Most applied-to categories',
  'admin.metrics.funnelPerDay': 'Funnel per day (views, clicks, confirmations)',
  'admin.metrics.services': 'Services',
  'admin.metrics.providers': 'Publishing accounts',
  'admin.metrics.newServices': 'New in range',
  'admin.metrics.serviceViews': 'Service views',

  'admin.metrics.summaryTitle': 'JobIt · Summary',
  'admin.metrics.whatIs':
    'JobIt brings together job offers from across Uruguay in one place and ranks them around what you are looking for.',
  'admin.metrics.period': 'Period',
  'admin.metrics.generatedOn': 'Generated on',
  'admin.metrics.servicesPublished': 'Published services',
  'admin.metrics.servicesPendingReview': 'Services pending review',
  'admin.metrics.demandEventsPerDay': 'Demand events per day',
  'admin.metrics.health': 'Health',
  'admin.metrics.lastScrape': 'Last scrape',
  'admin.metrics.uptime': 'API has been up for',
  'admin.metrics.uptimeUnit': 'seconds',
  'admin.metrics.growthWeek': 'vs. previous week',
  'admin.metrics.growthMonth': 'vs. previous month',
  'admin.metrics.noPrevious': 'no previous period',
  'admin.metrics.rangeAll': 'All',
  'admin.metrics.downloadCsv': 'Download CSV',
  'admin.metrics.printSummary': 'Printable summary',
  'admin.metrics.printNote':
    'JobIt does not identify people: usage figures are events per day. This summary includes no emails or company data.',
  'admin.metrics.generatedAt': 'Snapshot as of',
  'admin.econ.nav': 'Metrics sections',
  'admin.econ.summary': 'Summary',
  'admin.econ.health': 'Services and health',
  'admin.econ.market': 'Market',
  'admin.econ.unit': 'Unit economics',
  'admin.econ.market.note':
    'Paying side only: job searching is free. Yearly revenue if every company in each tier paid the plan.',
  'admin.econ.market.tam': 'TAM: all companies',
  'admin.econ.market.sam': 'SAM: companies that hire',
  'admin.econ.market.som': 'SOM: reachable in 3 years',
  'admin.econ.market.companies': '{n} companies',
  'admin.econ.market.source': 'Active companies: {n}. {label}.',
  'admin.econ.market.registered': 'Company accounts today: {n}.',
  'admin.econ.unit.note':
    'Values marked as real data come from your payments; the rest are assumptions.',
  'admin.econ.unit.ltv': 'LTV',
  'admin.econ.unit.cac': 'CAC',
  'admin.econ.unit.ratio': 'LTV / CAC',
  'admin.econ.unit.payback': 'Payback',
  'admin.econ.unit.months': '{n} months',
  'admin.econ.unit.noData': 'Needs spend and sign-ups',
  'admin.econ.assumptions': 'Assumptions',
  'admin.econ.field.monthlyPriceUsd': 'Monthly price (US$)',
  'admin.econ.field.hiringSharePct': 'Companies that hire (%)',
  'admin.econ.field.reachSharePct': 'Reach in 3 years (%)',
  'admin.econ.field.grossMarginPct': 'Gross margin (%)',
  'admin.econ.field.monthlyChurnPct': 'Monthly churn (%)',
  'admin.econ.field.acquisitionSpendUsd': 'Acquisition spend this month (US$)',
  'admin.econ.field.newPayingCompanies': 'New paying companies this month',
  'admin.econ.improve': 'What to improve',
  'admin.econ.improve.note':
    'What exists today, counted live, and what to do next.',
  'admin.econ.glossary': 'Glossary',
  'admin.econ.glossary.note': 'What each term means and what it is today.',
  'admin.econ.assumed': 'Assumption',
  'admin.econ.measured': 'Real data',
  'admin.econ.now.companies': 'Company accounts',
  'admin.econ.now.pro': 'Companies on Pro',
  'admin.econ.now.premium': 'Premium users',
  'admin.econ.now.paying': 'Paid in 30 days',
  'admin.econ.now.revenue': 'Revenue in 30 days',
  'admin.econ.tip.noPayments':
    'No payment has come in yet: charge a first company and validate the price.',
  'admin.econ.tip.cacCap':
    'Enter spend and new customers to see CAC. Keep it under {n} per customer.',
  'admin.econ.tip.ratioLow':
    'Each customer costs too much: LTV / CAC is below 3.',
  'admin.econ.tip.paybackLong':
    'It takes more than a year to recover the cost of a customer.',
  'admin.econ.tip.churnHigh':
    'Churn is above 5 % a month: ask why they leave before acquiring more.',
  'admin.econ.tip.somGap':
    'You have {n} registered companies out of the {total} the SOM targets.',
  'admin.econ.term.tam': 'TAM',
  'admin.econ.term.tam.def':
    'Total market: yearly revenue if every company in the country paid the plan.',
  'admin.econ.term.sam': 'SAM',
  'admin.econ.term.sam.def':
    'The part of TAM the product serves: companies that hire.',
  'admin.econ.term.som': 'SOM',
  'admin.econ.term.som.def':
    'The part of SAM you can realistically win in 3 years. This is the goal.',
  'admin.econ.term.ltv': 'LTV',
  'admin.econ.term.ltv.def':
    'Profit one customer brings for as long as they stay.',
  'admin.econ.term.cac': 'CAC',
  'admin.econ.term.cac.def':
    'Cost of getting a new customer: acquisition spend divided by new customers.',
  'admin.econ.term.ratio': 'LTV / CAC',
  'admin.econ.term.ratio.def':
    'Return on each unit spent on acquisition. Good: 3 or more.',
  'admin.econ.term.payback': 'Payback',
  'admin.econ.term.payback.def': 'Months to recover CAC. Good: under 12.',
  'admin.econ.term.churn': 'Churn',
  'admin.econ.term.churn.def':
    'Share of customers who stop paying each month. Good: under 5 %.',
  'admin.econ.term.margin': 'Gross margin',
  'admin.econ.term.margin.def':
    'What is left of each sale after the cost of delivering the service.',
  'admin.econ.term.mrr': 'MRR (monthly revenue)',
  'admin.econ.term.mrr.def': 'Money that came in over the last 30 days.',

  'admin.usage.unmetNote':
    'They were searched and there is not one published service.',

  'selftest.answer.1': 'Not at all',

  'selftest.answer.2': 'A little',

  'selftest.answer.3': 'More or less',

  'selftest.answer.4': 'Quite a lot',

  'selftest.answer.5': 'Completely',

  'selftest.item.e1': 'I am the life of the party.',

  'selftest.item.n1': 'I get stressed out easily.',

  'selftest.item.a1': 'I care little about other people.',

  'selftest.item.c1': 'I am always prepared.',

  'selftest.item.o1': 'I have a rich vocabulary.',

  'selftest.item.e2': "I don't talk a lot.",

  'selftest.item.n2': 'I feel calm most of the time.',

  'selftest.item.a2': 'I am interested in people.',

  'selftest.item.c2': 'I leave my things lying around.',

  'selftest.item.o2': 'I have trouble understanding abstract ideas.',

  'selftest.item.e3': 'I feel comfortable around people.',

  'selftest.item.n3': 'I worry about things.',

  'selftest.item.a3': 'I say things that offend people.',

  'selftest.item.c3': 'I pay attention to details.',

  'selftest.item.o3': 'I have a vivid imagination.',

  'selftest.item.e4': 'I prefer to stay in the background.',

  'selftest.item.n4': 'I rarely feel sad.',

  'selftest.item.a4': "I put myself in other people's shoes.",

  'selftest.item.c4': 'I make a mess of everything I touch.',

  'selftest.item.o4': 'I am not interested in abstract ideas.',

  'selftest.item.e5': 'I usually start conversations.',

  'selftest.item.n5': 'I get unsettled easily.',

  'selftest.item.a5': "I'm not interested in other people's problems.",

  'selftest.item.c5': 'I get chores done right away.',

  'selftest.item.o5': 'I have excellent ideas.',

  'selftest.item.e6': 'I have little to say.',

  'selftest.item.n6': 'I get upset easily.',

  'selftest.item.a6': 'I have a soft heart.',

  'selftest.item.c6': 'I often forget to put things back in place.',

  'selftest.item.o6': "I don't have a good imagination.",

  'selftest.item.e7': 'At parties I talk to many different people.',

  'selftest.item.n7': 'My mood changes a lot.',

  'selftest.item.a7': "I'm not really interested in others.",

  'selftest.item.c7': 'I like order.',

  'selftest.item.o7': 'I am quick to understand things.',

  'selftest.item.e8': "I don't like to draw attention to myself.",

  'selftest.item.n8': 'I have frequent mood swings.',

  'selftest.item.a8': 'I take time out for others.',

  'selftest.item.c8': 'I shirk my duties.',

  'selftest.item.o8': 'I use difficult words.',

  'selftest.item.e9': "I don't mind being the center of attention.",

  'selftest.item.n9': 'I get irritated easily.',

  'selftest.item.a9': "I feel other people's emotions.",

  'selftest.item.c9': 'I follow a schedule.',

  'selftest.item.o9': 'I spend time reflecting on things.',

  'selftest.item.e10': 'I am quiet around strangers.',

  'selftest.item.n10': 'I often feel sad.',

  'selftest.item.a10': 'I make people feel at ease.',

  'selftest.item.c10': 'I am exacting in my work.',

  'selftest.item.o10': 'I am full of ideas.',

  'selftest.trait.extroversion': 'Extraversion',

  'selftest.trait.extroversion.low': 'Reserve',

  'selftest.trait.extroversion.high': 'Sociability',

  'selftest.trait.amabilidad': 'Agreeableness',

  'selftest.trait.amabilidad.low': 'Frankness',

  'selftest.trait.amabilidad.high': 'Cooperation',

  'selftest.trait.responsabilidad': 'Conscientiousness',

  'selftest.trait.responsabilidad.low': 'Flexibility',

  'selftest.trait.responsabilidad.high': 'Method',

  'selftest.trait.estabilidad': 'Emotional stability',

  'selftest.trait.estabilidad.low': 'Sensitivity',

  'selftest.trait.estabilidad.high': 'Serenity',

  'selftest.trait.apertura': 'Openness to new things',

  'selftest.trait.apertura.low': 'Practicality',

  'selftest.trait.apertura.high': 'Curiosity',

  'selftest.phrase.mid': 'In the middle',

  'selftest.phrase.side': 'Closer to {trait}',

  'selftest.reading.extroversion.low':
    'You do better with calm and small steps. Working alone or in a small group costs you less, and an interview usually asks for a bit more energy than you spend day to day.',

  'selftest.reading.extroversion.mid':
    'You move well both with people and on your own. You can adapt to a job with a lot of contact or a quieter one without it weighing on you.',

  'selftest.reading.extroversion.high':
    'You gain energy from dealing with people. Talking, introducing yourself and taking the lead in a team come naturally to you.',

  'selftest.reading.amabilidad.low':
    'You say things as they are and put the result first. That helps where you have to decide, negotiate or set a limit; it is worth looking after the tone with the team.',

  'selftest.reading.amabilidad.mid':
    'You know how to give way when needed and also to defend your position. You sit halfway between cooperating and stating your view.',

  'selftest.reading.amabilidad.high':
    'You care how people are doing and tend to cooperate and help. That is an advantage where you have to look after people, listen or keep a good working atmosphere.',

  'selftest.reading.responsabilidad.low':
    'You work flexibly and adapt quickly to change. Holding very strict routines and paperwork is harder for you; lists and reminders help.',

  'selftest.reading.responsabilidad.mid':
    'You combine order with room to improvise. You do what matters without needing everything planned down to the detail.',

  'selftest.reading.responsabilidad.high':
    'You lean towards method: you plan, you meet deadlines and you look after details. Jobs with clear procedures that ask for consistency will feel natural to you.',

  'selftest.reading.estabilidad.low':
    'You feel things intensely and surprises move you. That also makes you alert to what can go wrong; choosing environments with support and predictable rhythms helps.',

  'selftest.reading.estabilidad.mid':
    'You handle everyday pressure well, though some situations weigh on you more than others. It is an even base for almost any job.',

  'selftest.reading.estabilidad.high':
    'You stay calm under pressure and bounce back quickly from a bad day. That is useful in jobs with rush, complaints or a lot of uncertainty.',

  'selftest.reading.apertura.low':
    'You prefer what is known and concrete: what has already been tried and works. You do well where things have to be done with method and no detours.',

  'selftest.reading.apertura.mid':
    'New ideas interest you without losing sight of the practical. You can learn something different or follow a procedure, depending on what the job asks for.',

  'selftest.reading.apertura.high':
    'You are drawn to learning, imagining and trying different ways of doing things. You will get bored sooner in a job that never changes than in one that does.',

  'selftest.notice.strong': "It isn't a psychometric test or a diagnosis.",

  'selftest.notice.body':
    'It is a guide to know yourself better and think about what kind of work feels comfortable to you. No company sees it or asks for it, and it does not replace the opinion of a professional.',

  'selftest.intro.saved.before': 'Your answers are saved',

  'selftest.intro.saved.strong': 'only on this device',

  'selftest.intro.saved.after':
    ', so you can pause and pick it up another day. They are not uploaded to any server, and if you clear your browser data they go with it.',

  'selftest.start': 'Start',

  'selftest.resume': 'Pick up where I left off',

  'selftest.restart': 'Start over',

  'selftest.repeat': 'Take the test again',

  'selftest.answered': '{n} of {total} answered',

  'selftest.part': 'Part {n} of {total}',

  'selftest.questions.hint':
    'Answer how much each sentence describes you, thinking about how you are in general and not on a particular day. There are no right answers.',

  'selftest.progress': 'Test progress',

  'selftest.missing.one': 'This one is still unanswered.',

  'selftest.missing.prefixOne': 'Still {n} unanswered in this part:',

  'selftest.missing.prefixOther': 'Still {n} unanswered in this part:',

  'selftest.missing.item': 'number {n}',

  'selftest.previous': 'Previous',

  'selftest.next': 'Next',

  'selftest.seeResult': 'See my result',

  'selftest.pauseHint':
    'When you pause, what you answered stays saved on this device.',

  'selftest.section.gente.title': 'Around people',

  'selftest.section.gente.hint':
    'How comfortable you feel among people: talking, serving them, being noticed.',

  'selftest.section.equipo.title': 'In a team',

  'selftest.section.equipo.hint':
    'How you get along with others: cooperating, listening, putting yourself in their shoes.',

  'selftest.section.orden.title': 'Order and follow-through',

  'selftest.section.orden.hint':
    'How you organize yourself: doing what you have to do, watching the details, keeping things tidy.',

  'selftest.section.presion.title': 'Under pressure',

  'selftest.section.presion.hint':
    'How stress, rushes and mood swings affect you.',

  'selftest.section.ideas.title': 'Ideas and learning',

  'selftest.section.ideas.hint':
    'Your curiosity: imagining, grasping new things and trying other ways of doing things.',

  'selftest.section.nav': 'Test sections',

  'selftest.section.home': 'Start',

  'selftest.section.result': 'Your result',

  'selftest.section.of': 'Section {n} of {total}',

  'selftest.section.status.empty': 'Not started',

  'selftest.section.status.partial': '{n} of {total} answered',

  'selftest.section.status.complete': 'Complete',

  'selftest.section.time': 'About {min} min · {total} statements',

  'selftest.section.start': 'Start',

  'selftest.section.continue': 'Continue',

  'selftest.section.redo': 'Redo',

  'selftest.section.pause': 'Pause and pick another',

  'selftest.section.finish': 'Finish section',

  'selftest.section.back': 'All sections',

  'selftest.section.next': 'Continue with “{title}”',

  'selftest.section.done.title': 'You completed “{title}”',

  'selftest.section.done.lead': 'This trait now shows up in your result.',

  'selftest.section.done.left':
    'You have done {done} of {total} sections. The more you do, the fuller your result.',

  'selftest.section.done.all':
    'You did all five sections: your profile is complete.',

  'selftest.hub.more.strong': 'The more sections you do, the better.',

  'selftest.hub.more.body':
    'Each section adds a trait to your profile and sharpens the categories we suggest.',

  'selftest.hub.overall': '{done} of {total} sections complete',

  'selftest.hub.seePartial': 'See my partial result',

  'selftest.hub.list': 'Pick a section',

  'selftest.hub.listHint':
    'In any order and at your own pace. Each one is ten statements and takes about {min} min.',

  'selftest.save.idle': 'It saves by itself, on this device.',

  'selftest.save.saved': 'Saved on this device.',

  'selftest.save.error':
    'I could not save in this browser: your answers stay here as long as you do not close the tab.',

  'selftest.redo.title': 'Redo “{title}”?',

  'selftest.redo.body':
    'The {n} answers of this section are deleted and its trait stays out of your result until you complete it again. The other sections do not change.',

  'selftest.redo.confirm': 'Yes, redo it',

  'selftest.restart.title': 'Start from scratch?',

  'selftest.restart.body':
    'The {n} answers and the result, from every section, are deleted. No copy is kept.',

  'selftest.restart.confirm': 'Yes, start from scratch',

  'selftest.result.partialTitle': 'Your partial result',

  'selftest.result.partialLead':
    'It comes from the {done} of {total} sections you completed: only the traits that could be measured, without making up the rest. The more sections you do, the fuller and fairer it gets.',

  'selftest.result.pending.title': 'To complete your profile',

  'selftest.result.pending.hint':
    'Each missing section adds a trait to the chart and sharpens the category suggestions.',

  'selftest.result.pending.trait': 'Measures: {trait}',

  'selftest.chart.pending': 'Not completed',

  'selftest.chart.partialHint':
    'Traits from missing sections have no dot: they are not calculated until you complete them.',

  'selftest.rubros.partialHint': 'They sharpen with more sections.',

  'selftest.rubros.partialEmpty':
    'What you answered is not enough yet to suggest categories. Complete another section and the list builds up.',

  'selftest.badge.locked':
    'The badge is built once you complete all five sections.',

  'selftest.result.title': 'Your result',

  'selftest.result.lead':
    'Five traits, each from 0 to 100 on the scale of the test itself. None is better than another: every point in the middle or at the ends suits different jobs.',

  'selftest.chart.card': 'Your profile in a chart',

  'selftest.chart.title': 'Your profile at a glance',

  'selftest.chart.hint':
    'The farther from the center, the closer to the end the trait names. There is no better shape than another.',

  'selftest.chart.caption':
    'Your five traits from 0 to 100 in a radar chart. The same content, as a table.',

  'selftest.chart.trait': 'Trait',

  'selftest.chart.score': 'Score from 0 to 100',

  'selftest.chart.reading': 'Reading',

  'selftest.traits.card': 'The five traits',

  'selftest.traits.highlight': 'Most noticeable',

  'selftest.rubros.card': 'Suggested categories',

  'selftest.rubros.title': 'Categories that usually fit this profile',

  'selftest.rubros.hint':
    'These are common-sense hints, not a list of what you can or cannot do. Tap one to see its offers.',

  'selftest.rubros.empty':
    'Your profile comes out even and no category stands out from the rest. Look at all the offers and pick what interests you most.',

  'selftest.badge.card': 'Your badge',

  'selftest.badge.hint':
    'An image with your most marked trait, to save or send. It is built in your browser: it is not uploaded anywhere and JobIt never finds out. Whoever receives it sees what it shows, so share it if you want.',

  'selftest.badge.alt':
    'My work profile on JobIt. What shows most in me: {trait}, {percent} of 100. {phrase}.',

  'selftest.erase': 'Delete my answers',

  'selftest.erase.confirm': 'Yes, delete',

  'selftest.erase.title': 'Delete your answers?',

  'selftest.import.title': 'Import a result',

  'selftest.import.hint':
    'Paste the result of another test or upload a .txt, .md or .json file: it needs all five traits with their scores, for example “Openness: 72%”. It is read in this browser and is not uploaded anywhere.',

  'selftest.import.label': 'Pasted result',

  'selftest.import.placeholder':
    'Extraversion: 70\nAgreeableness: 60\nConscientiousness: 80\nEmotional stability: 50\nOpenness: 90',

  'selftest.import.file': 'Choose a file',

  'selftest.import.button': 'Import result',

  'selftest.import.error':
    'I could not read that result: all five traits need their scores (for example “Openness: 72”). Nothing was changed.',

  'selftest.short.extroversion': 'Extraversion',

  'selftest.short.amabilidad': 'Agreeableness',

  'selftest.short.responsabilidad': 'Conscientiousness',

  'selftest.short.estabilidad': 'Stability',

  'selftest.short.apertura': 'Openness',

  'selftest.badge.test': 'Self-knowledge test',

  'selftest.badge.top': 'What shows most in me',

  'selftest.badge.score': '{phrase} · {n} of 100',

  'selftest.badge.footer': 'A guide to knowing myself better.',

  'selftest.badge.share': "My work profile, from JobIt's self-knowledge test.",

  'selftest.badge.shareTitle': 'My work profile',

  'selftest.badge.shared': 'Done, the share menu opened.',

  'selftest.badge.copied':
    'Image copied. Paste it wherever you want to share it.',

  'selftest.badge.downloaded':
    "Your browser doesn't allow sharing or copying: the image was downloaded.",

  'selftest.badge.failed': "Couldn't build the image. Try again.",

  'selftest.badge.downloadedNow': 'The image was downloaded to your device.',

  'selftest.badge.shareButton': 'Share',

  'selftest.badge.download': 'Download PNG',

  'selftest.badge.cancelled': '',

  'selftest.itemOf': 'Sentence {n} of {total}: {text}',

  'selftest.traitAria': '{trait}: {percent} of 100. {phrase}',

  'selftest.radarSummary': '{trait} {percent} of 100',

  'selftest.erase.body':
    'The {n} answers and the result are deleted from this device and cannot be recovered: JobIt keeps no copy. To see it again you have to take the test again.',

  'rubro.ventas': 'Sales and business',

  'rubro.atencionCliente': 'Customer service',

  'rubro.administracion': 'Administration and management',

  'rubro.oficios': 'Trades and construction',

  'rubro.produccion': 'Production and industry',

  'rubro.logistica': 'Logistics and distribution',

  'rubro.contabilidadFinanzas': 'Accounting and finance',

  'rubro.tecnologia': 'Technology',

  'rubro.datosAnalisis': 'Analysis and research',

  'rubro.salud': 'Health',

  'rubro.ingenieria': 'Engineering',

  'rubro.marketing': 'Marketing and advertising',

  'rubro.rrhh': 'Human resources',

  'rubro.educacion': 'Education',

  'rubro.diseno': 'Design and creativity',

  'rubro.otros': 'Others',

  'language.español': 'Spanish',

  'language.inglés': 'English',

  'language.portugués': 'Portuguese',

  'language.francés': 'French',

  'language.italiano': 'Italian',

  'language.alemán': 'German',

  'language.lenguaSenas': 'Uruguayan Sign Language',
}
