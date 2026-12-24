import { App } from "@slack/bolt";
import { config } from "dotenv";
import { VercelReceiver } from "@vercel/slack-bolt";
import { initializeApp } from "firebase/app"
import { getDatabase, ref } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyADpTKpcxNMXiJk2h-bSVx95qyDJcEfc3Q",
  authDomain: "share-a-fridge.firebaseapp.com",
  databaseURL: "https://share-a-fridge-default-rtdb.firebaseio.com",
  projectId: "share-a-fridge",
  storageBucket: "share-a-fridge.firebasestorage.app",
  messagingSenderId: "89354169480",
  appId: "1:89354169480:web:514926c9c62d6ba0bf833d"
};
const firebaseApp = initializeApp(firebaseConfig);
const firebaseDb = getDatabase(firebaseApp);
const notebook = ref(firebaseDb, "gifts");

config();
const receiver = new VercelReceiver();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
    receiver,
    deferInitialization: true,
});

app.message(/aur/i, async({ message, say }) => {
    if(message.subtype === undefined || message.subtype === 'thread_broadcast' || message.subtype === 'file_share'){
        await say(`aur aur aur!! I'm a seal too :sealparrot:`);
    }
});

app.command('/help', async({ command, ack, respond }) => {
    await ack();
    await respond(`what do you need help with? there's no commands yet. oops`);
});

app.command('/placegift', async({ command, ack, respond }) => {
    await ack();
    const senderName = command.user_name;

    // Got the matches and strip quotes from AI, as I'm unsure on how to properly separate the properties
    const matches = command.text.match(/(?:[^\s"'\u201C\u201D\u2018\u2019]+|["\u201C][^"\u201D]*["\u201D]|['\u2018][^'\u2019]*['\u2019])+/g);

    if (!matches || matches.length < 3){
        await respond(`
            Command was formatted incorrectly, try this:
            /placegift <"Gift description"> <0-100> <0-100>
        `);
        return;
    }
    const stripQuotes = (str: string) => str.replace(/^["'\u201C\u2018]|["'\u201D\u2019]$/g, "");

    const description = stripQuotes(matches[0]);
    const xValue = Math.max(0, Math.min(100, Number(matches[1])));
    const yValue = Math.max(0, Math.min(100, Number(matches[2])));

    await respond(`
        Test of username: From Slack: ${senderName},
        Test of description = ${description}
        Test of X = ${xValue},
        Test of Y = ${yValue}
    `);
});

app.command('/placegift-random', async({ command, ack, respond }) => {
    await ack();
    await respond(`Command was formatted incorrectly, try this:
        /placegift-random <"Gift description">`);
});

app.event("member_joined_channel", async({ event, say }) => {
    if(event.channel !== process.env.CHANNEL_ID) return;

    const random_phrases = [
        "you just fell from a plane and landed in here, awesome!",
        "you swam for longer than you thought and ended here, cool!",
        "you're a native seal speaker and you were brought to be sacrificed."
    ];

    await say(`Welcome to <#${event.channel.toString()}> <@${event.user}>.
    Apparently, ${random_phrases[Math.floor(Math.random() * random_phrases.length)]}`);
});

export default { fetch: receiver.fetch };