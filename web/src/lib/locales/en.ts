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
  'settings.privacyNote':
    'Nothing you write here leaves your browser unless you turn on account sync.',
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
}
