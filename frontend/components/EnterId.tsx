import React from 'react';

type EnterIdProps = {
    joinSanta: () => void;
    t: (key: string) => string;
};
export default function EnterId({ joinSanta, t }: EnterIdProps) {
    return (
        <div id="joinForm">
            <h4>{t('joinTitle')}</h4>
            <p>{t('joinHint')}</p>
            <input
                id="santaId"
                placeholder={t('santaIdPlaceholder')}
                maxLength="6"
                required
            />
            <div className="button-container">
                <button type="button" className="button" onClick={joinSanta}>
                    {t('joinButton')}
                </button>
            </div>
        </div>
    );
}
