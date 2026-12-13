import React, { useState, useEffect, useCallback } from 'react';
import Page from './components/Page';
import EnterId from './components/EnterId';
import PickParticipant from './components/PickParticipant';
import ViewPresent from './components/ViewPresent';
import { detectLang, makeT, Lang } from './i18n';

interface AppProps {
    id: string;
}

function SantaName({ santaName }) {
    if (!santaName) {
        return;
    }
    return <h3 className="center">🎄 {santaName} 🎄</h3>;
}

export default function App({ id }: AppProps) {
    const [santaInfo, setSantaInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [santaId, setSantaId] = useState(false);
    const [viewPresent, setViewPresent] = useState(false);
    const [participantName, setParticipantName] = useState(null);
    const [participantId, setParticipantId] = useState(null);
    const [giveToList, setGiveToList] = useState(null);
    const [wishList, setWishList] = useState([]);
    const [budget, setBudget] = useState(null);
    const [lang, setLang] = useState<Lang>('en');
    const t = makeT(lang);
    const getBaseURL = () => {
        return location.protocol + '//' + location.host;
    };
    const fetchSantaInformation = async (_id) => {
        const baseURL = getBaseURL();
        const url = `${baseURL}/santa/${_id}`;
        const santaInfo = await fetch(url).then((res) => res.json());
        // ?theme= URL override wins over the santa record's theme
        const urlTheme = new URLSearchParams(window.location.search).get('theme');
        const themes = ['default', 'north-pole', 'le-palace', 'chalet'];
        const theme =
            urlTheme && themes.includes(urlTheme)
                ? urlTheme
                : santaInfo && santaInfo.theme;
        if (theme) {
            document.documentElement.setAttribute('data-theme', theme);
        }
        return santaInfo;
    };
    let _id = id;
    const handleParticipantClick = useCallback(
        (id) => {
            setParticipantId(id);
            document.querySelector('.card').style.display = 'none';
            let listGiveToBuddies = [];
            const participantIdToName = {};
            for (const participant of santaInfo.participants) {
                participantIdToName[participant.id] = participant.name;
            }
            setParticipantName(participantIdToName[id]);
            const giveToIds = santaInfo.presents
                .filter((present) => present.fromParticipantId == id)
                .map((present) => present.toParticipantId);
            listGiveToParticipants = santaInfo.participants.filter((p) =>
                giveToIds.includes(p.id)
            );
            setGiveToList(listGiveToParticipants);
            setViewPresent(true);
            const wishListTemp = santaInfo.participants.filter(
                (p) => p.id === id
            )[0].wishList.filter((wish) => !wish.hidden);
            setWishList(wishListTemp);
            setBudget(santaInfo.budget);
        },
        [
            participantId,
            participantName,
            giveToList,
            viewPresent,
            wishList,
            santaInfo
        ]
    );
    const joinSanta = () => {
        _id = document.querySelector('#santaId').value;
        fetchSantaInformation(_id).then((santaInfo) => {
            setLoading(false);
            setSantaInfo(santaInfo);
            setSantaId(true);
            const searchParams = new URLSearchParams(document.location.search);
            searchParams.set('id', _id);
            window.location.search = searchParams;
        });
    };
    useEffect(() => {
        const detected = detectLang();
        setLang(detected);
        // keep the current query (e.g. santa id) when switching language
        document
            .querySelectorAll('.lang-switch a')
            .forEach((a) => {
                const url = new URL(window.location.href);
                url.searchParams.set(
                    'lang',
                    a.getAttribute('data-lang') || 'en'
                );
                a.setAttribute('href', url.toString());
            });
    }, []);
    useEffect(() => {
        if (_id === undefined) {
            if (document === undefined) {
                _id = 1;
                fetchSantaInformation(_id).then((santaInfo) => {
                    setLoading(false);
                    setSantaInfo(santaInfo);
                    setSantaId(true);
                });
            } else {
                const searchParams = new URLSearchParams(
                    document.location.search
                );
                _id = searchParams.get('id');
                if (_id !== null) {
                    fetchSantaInformation(_id).then((santaInfo) => {
                        setLoading(false);
                        setSantaInfo(santaInfo);
                        setSantaId(true);
                    });
                } else {
                    setLoading(false);
                }
            }
        }
    }, []);
    const daysLeft = santaInfo && santaInfo.eventDate
        ? Math.max(
              0,
              Math.ceil(
                  (new Date(santaInfo.eventDate).getTime() - Date.now()) /
                      86400000
              )
          )
        : null;
    if (loading) {
        return (
            <Page lang={lang}>
                <div>{t('loading')}</div>
            </Page>
        );
    }
    return (
        <Page lang={lang}>
            {santaId ? (
                <>
                    {daysLeft !== null ? (
                        <div className="countdown">
                            {t('countdown', { n: daysLeft })}
                        </div>
                    ) : null}
                    <SantaName santaName={santaInfo.name}></SantaName>
                    <PickParticipant
                        participants={santaInfo.participants}
                        handleParticipantClick={handleParticipantClick}
                        t={t}
                    ></PickParticipant>
                </>
            ) : (
                <EnterId joinSanta={() => joinSanta()} t={t}></EnterId>
            )}
            {viewPresent ? (
                <ViewPresent
                    participantId={participantId}
                    participantName={participantName}
                    giveToList={giveToList}
                    initialWishList={wishList}
                    budget={budget}
                    t={t}
                ></ViewPresent>
            ) : null}
        </Page>
    );
}
