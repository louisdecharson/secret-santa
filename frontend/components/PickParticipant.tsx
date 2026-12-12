import React from 'react';
import type { Participant } from '@prisma/client';
import UserOption from './UserOption';

type PickParticipantProps = {
    participants: Participant[];
    handleParticipantClick: (number) => void;
    t: (key: string) => string;
};

export default function PickParticipant({
    participants,
    handleParticipantClick,
    t
}: PickParticipantProps) {
    const listParticipants = participants.map((participant) => (
        <UserOption
            name={participant.name}
            key={participant.id}
            onParticipantClick={() => handleParticipantClick(participant.id)}
        />
    ));
    return (
        <div id="pickParticipant">
            <div className="card">
                <h4>{t('whoAreYou')}</h4>
                <div className="text-gold italic">{t('dontCheat')}</div>
                <div className="participant-list">{listParticipants}</div>
            </div>
        </div>
    );
}
