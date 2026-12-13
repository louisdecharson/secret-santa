import { Elysia, t } from 'elysia';
import { html } from '@elysiajs/html';
import { staticPlugin } from '@elysiajs/static';
import { PrismaClient } from '@prisma/client';
// import { testPostBody } from './routes.tsx'
import { createElement } from 'react';
import { renderToReadableStream } from 'react-dom/server.browser';
import { renderToString } from 'react-dom/server';
import App from '../frontend/App.tsx';

const db = new PrismaClient();
const hostname = '0.0.0.0';
const port = process.env.PORT || 3000;
// Bind the port first so the machine is reachable immediately,
// then build the frontend bundle in the background.
const app = new Elysia().use(html()).use(staticPlugin()).listen({
    port: port,
    hostname: hostname
});
const frontendBuild = Bun.build({
    entrypoints: ['./frontend/index.tsx'],
    outdir: './public'
});

app.get('/', () => Bun.file('public/index.html').text());
app.get('/admin', () => Bun.file('public/pages/admin.html').text());
app.get('/create', () => Bun.file('public/pages/create.html').text());
app.post('/create', async ({ set, body }) => {
    const createdSanta = await createSanta(body);
    if (createdSanta instanceof Response) {
        return createdSanta;
    }
    return createdSanta;
});
app.get(
    '/join',
    async ({ query }) => {
        // create our react App component
        const app = createElement(App, query);
        const stream = await renderToReadableStream(app, {
            bootstrapScripts: ['/public/index.js']
        });
        return new Response(stream, {
            headers: { 'Content-Type': 'text/html' }
        });
    },
    {
        query: t.Object({
            id: t.Optional(t.String()),
            lang: t.Optional(t.String()),
            theme: t.Optional(t.String())
        })
    }
);
app.get('/santa', async () => {
    return db.santa.findMany({
        orderBy: [
            {
                createdAt: 'desc'
            }
        ],
        include: {
            participants: true,
            presents: true
        }
    });
});
app.get('/santa/:id', async ({ params: { id } }) => {
    return db.santa.findUnique({
        where: {
            id: parseInt(id)
        },
        include: {
            participants: {
                include: {
                    wishList: true
                }
            },
            presents: true
        }
    });
});

app.put('/santa/:id', async ({ params: { id }, body }) => {
    const data = {};
    if (body && THEMES.includes(body.theme)) {
        data.theme = body.theme;
    }
    if (body && typeof body.name === 'string') {
        data.name = body.name;
    }
    if (body && typeof body.budget === 'string') {
        data.budget = body.budget;
    }
    if (body && 'eventDate' in body) {
        // empty/invalid clears the date -> back to next Dec 25
        data.eventDate = parseEventDate(body.eventDate) || nextChristmas(new Date());
    }
    return db.santa.update({
        where: { id: parseInt(id) },
        data
    });
});

app.get('/participant', async () => {
    return db.participant.findMany({
        include: {
            presentsReceived: true,
            presentsGiven: true
        }
    });
});
app.get('/participant/:id', async ({ params: { id } }) => {
    return db.participant.findUnique({
        where: {
            id: parseInt(id)
        },
        include: {
            presentsReceived: true,
            presentsGiven: true
        }
    });
});

app.get('/wish', async () => {
    return db.wish.findMany({
        include: {
            participant: true
        }
    });
});
app.post('/wish', async ({ body }) => {
    const createdWish = await db.participant.update({
        where: { id: body.participantId },
        data: {
            wishList: {
                create: [{ item: body.item }]
            }
        },
        include: {
            wishList: true
        }
    });
    return createdWish;
});

app.get('/wish/:id', async ({ params: { id } }) => {
    return db.wish.findUnique({
        where: {
            id: parseInt(id)
        },
        include: {
            participant: true
        }
    });
});
app.delete('/wish/:id', async ({ params: { id } }) => {
    const deleteWish = await db.wish.deleteMany({
        where: {
            id: parseInt(id)
        }
    });
});
app.put('/wish/:id', async ({ params: { id }, body }) => {
    return db.wish.update({
        where: {
            id: parseInt(id)
        },
        data: body
    });
});

console.log(
    `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
const THEMES = ['default', 'north-pole', 'le-palace', 'chalet'];
// next Dec 25 strictly after `from` (stored at UTC noon to avoid
// timezone off-by-one when reading the date back as yyyy-mm-dd)
const nextChristmas = (from) => {
    const year = from.getUTCFullYear();
    let xmas = new Date(Date.UTC(year, 11, 25, 12));
    if (xmas <= from) {
        xmas = new Date(Date.UTC(year + 1, 11, 25, 12));
    }
    return xmas;
};
const parseEventDate = (value) => {
    if (!value || typeof value !== 'string') return null;
    const d = new Date(`${value}T12:00:00Z`);
    return isNaN(d.getTime()) ? null : d;
};
const createSanta = async (formData) => {
    const parsedData = {
        name: formData.name || null,
        numberOfPresent: parseInt(formData.numberOfPresent),
        theme: THEMES.includes(formData.theme) ? formData.theme : 'default',
        // default: next Dec 25 after creation
        eventDate: parseEventDate(formData.eventDate) || nextChristmas(new Date()),
        participants: {
            create: []
        },
        id: getRandomInteger(),
        budget: formData.budget || null
    };
    for (const [key, value] of Object.entries(formData)) {
        if (key.startsWith('participants_') && value.trim() !== '') {
            parsedData.participants.create.push({
                name: value.trim()
            });
        }
    }
    const createdSanta = await db.santa.create({
        data: parsedData,
        include: {
            participants: true
        }
    });
    // mapping between name of participant and participant db id
    const nameToId = {};
    for (const participant of createdSanta.participants) {
        nameToId[participant.name] = participant.id;
    }
    const presentsAllocation = JSON.parse(formData.presentsAllocation);
    // Allocation is done with form id which are different than participant db id
    const idToName = JSON.parse(formData.idToName);
    const forbiddenPairs = formData.forbiddenPairs
        ? JSON.parse(formData.forbiddenPairs)
        : [];
    const forbiddenSet = new Set(
        forbiddenPairs.map(
            (pair) => `${pair.giver} does not give to ${pair.receiver}`
        )
    );
    for (const [giver, receivers] of Object.entries(presentsAllocation)) {
        for (const receiver of receivers) {
            // for each id, we need to map from form id to db id
            const giverName = idToName[giver];
            const receiverName = idToName[receiver];
            const forbiddenKey = `${giverName} does not give to ${receiverName}`;
            if (forbiddenSet.has(forbiddenKey)) {
                return new Response(
                    `Error: forbidden allocation violated - ${forbiddenKey}`,
                    { status: 400 }
                );
            }
            const createdPresent = await db.present.create({
                data: {
                    fromParticipantId: nameToId[giverName],
                    toParticipantId: nameToId[receiverName],
                    santaId: createdSanta.id
                }
            });
        }
    }
    const createdSantaWithPresents = await db.santa.findUnique({
        where: {
            id: createdSanta.id
        },
        include: {
            participants: true,
            presents: true
        }
    });
    return createdSantaWithPresents;
};

function getRandomInteger(): number {
    return Math.floor(Math.random() * 1000000);
}

export const allocatePresentToParticipants = (
    participants,
    numberOfPresent,
    forbidden = []
) => {
    // forbidden is a list of [giver, receiver] pairs that are not allowed
    const forbiddenSet = new Set(
        forbidden.map(([giver, receiver]) => `${giver}->${receiver}`)
    );
    // retry several times as a random allocation can get stuck
    for (let attempt = 0; attempt < 1000; attempt++) {
        const allocation = tryAllocatePresentToParticipants(
            participants,
            numberOfPresent,
            forbiddenSet
        );
        if (allocation !== null) {
            return allocation;
        }
    }
    return null;
};

const tryAllocatePresentToParticipants = (
    participants,
    numberOfPresent,
    forbiddenSet
) => {
    const allocation = {};
    const receivers = [];
    for (const giver of participants) {
        allocation[giver] = [];
    }
    for (let i = 0; i < numberOfPresent; i++) {
        receivers.push(...participants.slice());
    }

    for (let i = 0; i < participants.length; i++) {
        const giver = participants[i];

        for (let j = 0; j < numberOfPresent; j++) {
            let validReceivers = receivers.filter(
                (receiver) =>
                    receiver !== giver &&
                    allocation[giver].indexOf(receiver) === -1 &&
                    !forbiddenSet.has(`${giver}->${receiver}`)
            );

            if (validReceivers.length === 0) {
                // No valid receiver for this giver: this attempt failed
                return null;
            }

            const randomIndex = Math.floor(
                Math.random() * validReceivers.length
            );
            const receiver = validReceivers[randomIndex];
            allocation[giver].push(receiver);
            receivers.splice(receivers.indexOf(receiver), 1);
        }
    }

    return allocation;
};
