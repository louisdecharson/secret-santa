import React, { useState, useEffect } from 'react';
import type { Wish } from '@prisma/client';
import getBaseURL from '../utils';

type ViewPresentProps = {
    participantId: integer;
    participantName: string;
    giveToList: string[];
    wishList: Wish[];
    onWishCheck: (wishId: string, participantId: string) => void;
    t: (key: string, vars?: Record<string, string>) => string;
};

function WishItem({ id, onChange, onDelete, item, locked, t }) {
    const [visible, setVisible] = useState(true);
    const [debouncedText, setDebouncedText] = useState(item);

    const deleteWish = () => {
        setVisible(false);
    };
    useEffect(() => {
        if (!item || item === debouncedText) return;
        const timeout = setTimeout(() => onChange(id, debouncedText), 500);
        return () => clearTimeout(timeout);
    }, [item, debouncedText]);
    return (
        <div className="input-container">
            <input
                type="text"
                name={`wish_${id}`}
                value={debouncedText}
                onChange={(e) => setDebouncedText(e.target.value)}
                disabled={locked}
            />
            <button
                className="delete-button"
                type="button"
                onClick={() => onDelete(id)}
            >
                {locked ? t('remove') : t('delete')}
            </button>
        </div>
    );
}
function WishList({ wishList, onWishChange, onWishDelete, loading = false, t }) {
    return wishList.length > 0 ? (
        <div id="wishList">
            {wishList.map((wish) => (
                <WishItem
                    key={wish.id}
                    id={wish.id}
                    onChange={onWishChange}
                    onDelete={onWishDelete}
                    item={wish.item}
                    locked={wish.locked}
                    t={t}
                />
            ))}
        </div>
    ) : (
        <div className="italic text-muted">
            {loading ? t('loading') : t('noWishes')}
        </div>
    );
}
function AddWishForm({ onWishSubmit, t }) {
    const [value, setValue] = useState('');
    return (
        <form
            className="new-wish-form"
            onSubmit={(e) => {
                e.preventDefault();
                onWishSubmit(value, e);
                setValue('');
            }}
        >
            <input
                type="text"
                id="input-new-wish"
                placeholder={t('addWishPlaceholder')}
                name="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
            />
            <button type="submit">{t('addWishButton')}</button>
        </form>
    );
}

function WishToGive({ initialWish, participantId, t }) {
    const [wish, setWish] = useState(initialWish);
    const [locked, setLocked] = useState(wish.locked || false);
    const [disabled, setDisabled] = useState(false);

    const baseURL = getBaseURL();
    const wishURL = `${baseURL}/wish/${wish.id}`;

    const onWishCheck = async () => {
        const updatedWish = {
            id: wish.id,
            locked: !locked,
            lockedById: participantId
        };
        setLocked(!locked);
        await fetch(wishURL, {
            method: 'put',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedWish)
        }).then((res) => res.json());
        setWish({ ...wish, ...updatedWish });
    };

    useEffect(() => {
        setDisabled(locked && participantId !== wish.lockedById);
    });

    // A wish hidden by the receiver is only visible to the Santa who
    // reserved it, together with a notification.
    if (wish.hidden && wish.lockedById !== participantId) {
        return null;
    }

    return (
        <li key={wish.id}>
            <span className={locked ? 'wish-locked' : ''}>
                🎁 - {wish.item}
            </span>
            {wish.hidden ? (
                <span className="text-muted ml">
                    {t('removedBy', { name: wish.hiddenBy })}
                </span>
            ) : (
                ''
            )}
            {disabled ? (
                <span className="text-muted ml">
                    {t('alreadyLocked')}
                </span>
            ) : (
                <button
                    className={locked ? 'wish-lock alert' : 'wish-lock '}
                    type="checkbox"
                    id={wish.id}
                    defaultChecked={locked}
                    onClick={() => onWishCheck()}
                >
                    {!locked ? t('reserveGift') : t('unreserveGift')}
                </button>
            )}
        </li>
    );
}

export default function ViewPresent({
    participantId,
    participantName,
    giveToList,
    initialWishList,
    budget,
    t
}: ViewPresentProps) {
    const [wishList, setWishList] = useState(initialWishList);

    const listBuddies = giveToList.map((participant) => (
        <li className="buddy" key={participant.id}>
            ☃️ {participant.name}
            {participant.wishList.length > 0 ? (
                <div className="text-gold italic">
                    {t('wishListOf', { name: participant.name })}
                    <ul className="wishes-list">
                        {participant.wishList.map((wish) => (
                            <WishToGive
                                initialWish={wish}
                                participantId={participantId}
                                t={t}
                            />
                        ))}
                    </ul>
                </div>
            ) : (
                ''
            )}
        </li>
    ));
    const baseURL = getBaseURL();
    const wishURL = `${baseURL}/wish`;

    const onWishChange = async (wishId, wishText) => {
        const updatedWish = {
            id: wishId,
            item: wishText
        };
        const wishURLId = `${wishURL}/${wishId}`;
        await fetch(wishURLId, {
            method: 'put',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedWish)
        }).then((res) => res.json());
        setWishList((oldWishList) =>
            oldWishList.map((wish) =>
                wish.id === wishId
                    ? {
                          ...wish,
                          ...updatedWish
                      }
                    : wish
            )
        );
    };
    const onWishDelete = async (wishId) => {
        const wishURLId = `${wishURL}/${wishId}`;
        const wish = wishList.find((w) => w.id === wishId);
        if (wish && wish.locked) {
            // The gift is reserved by someone else: do not delete it, just
            // hide it from the wish list and let the reserver know.
            await fetch(wishURLId, {
                method: 'put',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    hidden: true,
                    hiddenBy: participantName
                })
            }).then((res) => res.json());
        } else {
            await fetch(wishURLId, { method: 'delete' });
        }
        setWishList((wishes) => wishes.filter(({ id }) => id !== wishId));
    };

    const onWishSubmit = async (wishText) => {
        await fetch(wishURL, {
            method: 'post',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                participantId: parseInt(participantId),
                item: wishText
            })
        })
            .then((res) => res.json())
            .then((updatedParticipant) => {
                setWishList(updatedParticipant.wishList);
            });
    };

    return (
        <div className="action">
            <h3>{t('welcome', { name: participantName })}</h3>
            {budget ? (
                <div className="mb" id="budgetDisplay">
                    <span>{t('budget')}</span>
                    <span className="text-gold" id="santaBudget">
                        {budget}
                    </span>
                </div>
            ) : (
                ''
            )}
            <div className="rounded-div mb">
                <h4>{t('yourBuddies')}</h4>
                <span className="text-gold italic">
                    {t('needPresent')}
                </span>
                <ul className="buddies-list mt-5">{listBuddies}</ul>
            </div>
            <div className="rounded-div">
                <h4>{t('wishListTitle')}</h4>
                <span className="text-gold italic">
                    {t('wishListHint')}
                </span>
                <div className="wish-list-container">
                    <WishList
                        wishList={wishList}
                        onWishChange={onWishChange}
                        onWishDelete={onWishDelete}
                        t={t}
                    />
                    <AddWishForm onWishSubmit={onWishSubmit} t={t} />
                </div>
            </div>
        </div>
    );
}
