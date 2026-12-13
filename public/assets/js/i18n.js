// Static-page translations (home / create / admin). The React app has its
// own dictionary in frontend/i18n.ts.
const I18N = {
    en: {
        homeTitle: 'Welcome to Secret Santa 🎅!',
        homeCreate: 'Create a Santa 🎁',
        homeJoin: 'Join a Santa 🎉',
        createTitle: 'Create a Secret Santa 🎁',
        createName: 'Give it a name 📍',
        themeLabel: 'Theme 🎨',
        eventDateLabel: 'Event date (optional, defaults to next Dec 25) 📅',
        thEventDate: 'Event date 📅',
        theme_default: 'Default (pine forest) 🎄',
        theme_north_pole: 'North Pole ❄️',
        theme_le_palace: 'Le Palace 🪩',
        theme_chalet: 'Chalet 🔥',
        createParticipants: 'Who is participating 🕺 ?',
        addParticipant: 'Add participant',
        forbiddenTitle: 'Forbidden allocations (optional) 🚫',
        forbiddenHint: 'Someone should not give a gift to someone else',
        forbiddenGiver: 'does not give to',
        forbiddenAdd: 'Add',
        numberOfPresent: 'Number of presents per participant 🎁',
        whoGives: 'Who gives to whom 🎁',
        allocate: 'Allocate Santas',
        reallocate: '🔄 Reallocate Santas',
        notHappy: 'Not happy with the allocation ? Allocate Santas again',
        budget: 'Add a budget (optional) 🤑',
        createButton: 'Create',
        resetButton: 'Reset',
        viewTitle: 'Ho-ho-ho Santa is coming 🎉 !',
        santaId: 'Secret Santa Id: ',
        team: "Santa's Team ☃️",
        participants: 'participants',
        whoGivesView: 'Who gives to whom 🎁',
        presentPerParticipant: 'present per participant',
        share: 'Share Santa',
        adminTitle: 'Secret Santa - Admin panel',
        adminList: 'List of santas',
        thId: 'Santa Id',
        thName: 'Name',
        thDate: 'Date creation',
        thNbParticipants: 'Nb of participants',
        thNbPresents: 'Nb of presents',
        thBudget: 'Budget',
        thJoin: 'Join',
        thTheme: 'Theme 🎨',
        noName: 'No name',
        noBudget: 'No budget',
        join: 'Join',
        givesTo: '{giver} gives to {receiver}',
        shareCopied:
            'Copied link <a href={url}>{url}</a> to your clipboard, share it with your friends !',
        errorMaxPresents:
            'Error: For {nb} participants, the maximum number of presents is {max}',
        errorImpossible:
            'Error: impossible to allocate presents with these forbidden allocations. Please remove some of them or add more participants.',
        errorForbiddenSelf:
            'Error: a participant cannot be forbidden from giving to themselves',
        serverError:
            'Internal server error when creating the santa. There is nothing you can do on your side unfortunately. Reach out to developers with the error message: {error}',
        participantsUnit: 'participants',
        presentPerParticipant: 'present per participant',
        bulkTitle: '…or add several at once 🚀',
        bulkHint:
            'Tip: paste several names separated by commas to add them all at once',
        bulkPlaceholder: 'Gaspard, Melchior, Balthazar...',
        bulkAdd: 'Add'
    },
    fr: {
        homeTitle: 'Bienvenue dans le Secret Santa 🎅 !',
        homeCreate: 'Créer un Santa 🎁',
        homeJoin: 'Rejoindre un Santa 🎉',
        createTitle: 'Crée un Secret Santa 🎁',
        createName: 'Donne-lui un nom 📍',
        themeLabel: 'Thème 🎨',
        eventDateLabel: 'Date de l’événement (optionnel, prochain 25 déc par défaut) 📅',
        thEventDate: 'Date de l’événement 📅',
        theme_default: 'Par défaut (forêt de sapins) 🎄',
        theme_north_pole: 'Pôle Nord ❄️',
        theme_le_palace: 'Le Palace 🪩',
        theme_chalet: 'Chalet 🔥',
        createParticipants: 'Qui participe 🕺 ?',
        addParticipant: 'Ajouter un participant',
        forbiddenTitle: 'Allocations interdites (optionnel) 🚫',
        forbiddenHint:
            'Quelqu’un ne doit pas offrir de cadeau à quelqu’un d’autre',
        forbiddenGiver: 'n’offre pas à',
        forbiddenAdd: 'Ajouter',
        numberOfPresent: 'Nombre de cadeaux par participant 🎁',
        whoGives: 'Qui offre à qui 🎁',
        allocate: 'Allouer les Santas',
        reallocate: '🔄 Réallouer les Santas',
        notHappy: 'Pas satisfait de l’allocation ? Alloue les Santas à nouveau',
        budget: 'Ajoute un budget (optionnel) 🤑',
        createButton: 'Créer',
        resetButton: 'Réinitialiser',
        viewTitle: 'Ho-ho-ho, le Santa arrive 🎉 !',
        santaId: 'ID du Secret Santa : ',
        team: 'L’équipe du Santa ☃️',
        participants: 'participants',
        whoGivesView: 'Qui offre à qui 🎁',
        presentPerParticipant: 'cadeau par participant',
        share: 'Partager le Santa',
        adminTitle: 'Secret Santa - Panneau admin',
        adminList: 'Liste des santas',
        thId: 'ID du Santa',
        thName: 'Nom',
        thDate: 'Date de création',
        thNbParticipants: 'Nb de participants',
        thNbPresents: 'Nb de cadeaux',
        thBudget: 'Budget',
        thJoin: 'Rejoindre',
        thTheme: 'Thème 🎨',
        noName: 'Sans nom',
        noBudget: 'Sans budget',
        join: 'Rejoindre',
        givesTo: '{giver} offre à {receiver}',
        shareCopied:
            'Lien <a href={url}>{url}</a> copié dans le presse-papiers, partage-le avec tes amis !',
        errorMaxPresents:
            'Erreur : pour {nb} participants, le nombre maximum de cadeaux est {max}',
        errorImpossible:
            'Erreur : impossible d’allouer les cadeaux avec ces allocations interdites. Retire certaines interdictions ou ajoute des participants.',
        errorForbiddenSelf:
            'Erreur : un participant ne peut pas être interdit de s’offrir un cadeau à lui-même',
        serverError:
            'Erreur interne lors de la création du santa. Reach out to developers avec le message d’erreur : {error}',
        participantsUnit: 'participants',
        presentPerParticipant: 'cadeau par participant',
        bulkTitle: '…ou ajoute plusieurs d’un coup 🚀',
        bulkHint:
            'Astuce : colle plusieurs noms séparés par des virgules pour tous les ajouter d’un coup',
        bulkPlaceholder: 'Gaspard, Melchior, Balthazar...',
        bulkAdd: 'Ajouter'
    }
};

(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('lang');
    let lang = fromUrl === 'fr' || fromUrl === 'en' ? fromUrl : null;
    if (lang) {
        localStorage.setItem('lang', lang);
    } else {
        lang =
            localStorage.getItem('lang') === 'fr' ||
            (navigator.language || 'en').slice(0, 2) === 'fr'
                ? 'fr'
                : 'en';
        if (localStorage.getItem('lang')) lang = localStorage.getItem('lang');
    }
    document.documentElement.lang = lang;
    // ?theme= URL override (to preview a santa with another theme)
    const THEMES = ['default', 'north-pole', 'le-palace', 'chalet'];
    const urlTheme = params.get('theme');
    if (THEMES.includes(urlTheme)) {
        document.documentElement.setAttribute('data-theme', urlTheme);
    }
    const dict = I18N[lang] || I18N.en;
    // expose a global translator for the other static-page scripts
    window.LANG = lang;
    window.t = (key, vars = {}) => {
        let text = dict[key] ?? I18N.en[key] ?? key;
        for (const [k, v] of Object.entries(vars)) {
            text = text.split(`{${k}}`).join(v);
        }
        return text;
    };
    for (const el of document.querySelectorAll('[data-i18n]')) {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) el.innerHTML = dict[key];
    }
    for (const el of document.querySelectorAll('[data-i18n-placeholder]')) {
        const key = el.getAttribute('data-i18n-placeholder');
        if (dict[key]) el.setAttribute('placeholder', dict[key]);
    }
    for (const el of document.querySelectorAll('[data-i18n-value]')) {
        const key = el.getAttribute('data-i18n-value');
        if (dict[key]) el.value = dict[key];
    }
    // language switcher
    for (const el of document.querySelectorAll('.lang-switch a')) {
        const target = el.getAttribute('data-lang');
        const url = new URL(window.location.href);
        url.searchParams.set('lang', target);
        el.setAttribute('href', url.toString());
    }
})();
