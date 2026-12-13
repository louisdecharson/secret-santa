export type Lang = 'en' | 'fr';

export const translations: Record<Lang, Record<string, string>> = {
    en: {
        loading: 'Loading...',
        joinTitle: 'Join a Secret Santa 🎄',
        joinHint: 'Enter ID for the Secret Santa you want to join:',
        joinButton: 'Join',
        santaIdPlaceholder: 'Santa ID',
        whoAreYou: 'Who are you ?',
        dontCheat: "Click on your name (don't cheat 🍂)",
        welcome: 'Welcome to Secret Santa {name} 🦌!',
        budget: 'Budget 💸: ',
        yourBuddies: 'Your buddies',
        needPresent:
            '🎁 You need to find a present for the following person:',
        wishListTitle: 'Your wish list',
        wishListHint: 'Help your Santa find the right present',
        noWishes:
            'No wishes added yet, you can add a wish using the field below',
        addWishPlaceholder: 'Add new wish...',
        addWishButton: 'Add Wish',
        delete: 'Delete',
        remove: 'Remove',
        reserveGift: 'Reserve gift 🔒',
        unreserveGift: 'Unreserve gift 🔓',
        alreadyLocked: '(Gift already locked by another Santa)',
        removedBy:
            '(This present has been removed from the wish list by {name})',
        wishListOf: "{name}'s wish list:",
        countdown: 'D-{n} 🎉',
    },
    fr: {
        loading: 'Chargement...',
        joinTitle: 'Rejoins un Secret Santa 🎄',
        joinHint: 'Entre l’ID du Secret Santa que tu veux rejoindre :',
        joinButton: 'Rejoindre',
        santaIdPlaceholder: 'ID du Santa',
        whoAreYou: 'Qui es-tu ?',
        dontCheat: 'Clique sur ton nom (ne triche pas 🍂)',
        welcome: 'Bienvenue dans le Secret Santa {name} 🦌 !',
        budget: 'Budget 💸 : ',
        yourBuddies: 'Tes destinataires',
        needPresent:
            '🎁 Tu dois trouver un cadeau pour la personne suivante :',
        wishListTitle: 'Ta liste de souhaits',
        wishListHint: 'Aide ton Secret Santa à trouver le bon cadeau',
        noWishes:
            'Aucun souhait pour le moment, ajoute-en un avec le champ ci-dessous',
        addWishPlaceholder: 'Ajouter un souhait...',
        addWishButton: 'Ajouter',
        delete: 'Supprimer',
        remove: 'Retirer',
        reserveGift: 'Réserver 🎁 🔒',
        unreserveGift: 'Annuler 🔓',
        alreadyLocked: '(Cadeau déjà réservé par un autre Secret Santa)',
        removedBy:
            '(Ce cadeau a été retiré de la liste de souhaits par {name})',
        wishListOf: 'Liste de souhaits de {name} :',
        countdown: 'J-{n} 🎉',
    }
};

export function detectLang(): Lang {
    if (typeof window === 'undefined') return 'en';
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'fr' || fromUrl === 'en') {
        localStorage.setItem('lang', fromUrl);
        return fromUrl;
    }
    const stored = localStorage.getItem('lang');
    if (stored === 'fr' || stored === 'en') return stored;
    const nav = (navigator.language || 'en').slice(0, 2);
    return nav === 'fr' ? 'fr' : 'en';
}

export function makeT(lang: Lang) {
    return (key: string, vars: Record<string, string> = {}): string => {
        let text = translations[lang][key] ?? translations.en[key] ?? key;
        for (const [k, v] of Object.entries(vars)) {
            text = text.replace(`{${k}}`, v);
        }
        return text;
    };
}
