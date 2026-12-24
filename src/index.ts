import { App } from "@slack/bolt";
import { config } from "dotenv";
import { VercelReceiver } from "@vercel/slack-bolt";
import { initializeApp } from "firebase/app"
import { getDatabase, ref, push } from "firebase/database";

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

app.command('/sealy-help', async({ command, ack, respond }) => {
    await ack();
    await respond(`HIIII! We have the following commands:
        - /placegift <"Gift description"> <1-6> <0-100> <0-100>
        - /placegift-random <"Gift description">

        If you have any other questions, ask away!
    `);
});

app.command('/placegift', async({ command, ack, respond }) => {
    await ack();

    // Got the matches and strip quotes from AI, as I'm unsure on how to properly separate the properties
    const matches = command.text.match(/(?:[^\s"'\u201C\u201D\u2018\u2019]+|["\u201C][^"\u201D]*["\u201D]|['\u2018][^'\u2019]*['\u2019])+/g);

    if (!matches || matches.length < 4){
        await respond(`
            Command was formatted incorrectly, try this:
            /placegift <"Gift description"> <1-6> <0-100> <0-100>
            ex: /placegift "My gift description" 3 30 75
        `);
        return;
    }
    const stripQuotes = (str: string) => str.replace(/^["'\u201C\u2018]|["'\u201D\u2019]$/g, "");

    const senderName = `Slack: ${command.user_name}`;
    const description = stripQuotes(matches[0]);
    
    const pictureId = Math.max(1, Math.min(6, Number(matches[1])));
    const picture = `gift${pictureId}.png`;

    const xValue = Math.max(0, Math.min(100, Number(matches[2])));
    const yValue = Math.max(0, Math.min(100, Number(matches[3])));
    if(Number.isNaN(xValue) || Number.isNaN(yValue)){
        await respond(`One of the two numbers you entered are not numbers, or it isn't a valid number?`);
        return;
    }

    const gift = {
        name: senderName,
        message: description,
        picture: picture,
        x: xValue,
        y: yValue
    }

    try{
        await push(notebook, gift);
        await respond(`Submitted gift succesfully, go find it in: https://indieseal.github.io/Share-a-refrigerator/`);
    }
    catch(error){
        await respond(`
            Apparently, there was a Firebase error,
            I'd appreciate it if you could let me know :D. Error: ${error}
        `);
    }
});

app.command('/placegift-random', async({ command, ack, respond }) => {
    await ack();

    // Got the matches and strip quotes from AI, as I'm unsure on how to properly separate the properties
    const matches = command.text.match(/(?:[^\s"'\u201C\u201D\u2018\u2019]+|["\u201C][^"\u201D]*["\u201D]|['\u2018][^'\u2019]*['\u2019])+/g);

    if (!matches || matches.length < 1){
        await respond(`
            Command was formatted incorrectly, try this:
            /placegift-random <"Gift description">
            ex: /placegift-random "My gift description"
        `);
        return;
    }
    const stripQuotes = (str: string) => str.replace(/^["'\u201C\u2018]|["'\u201D\u2019]$/g, "");

    const randomPicture = Math.floor(Math.random() * 6) + 1

    const senderName = `Slack: ${command.user_name}`;
    const description = stripQuotes(matches[0]);
    const picture = `gift${randomPicture}.png`;
    const xValue = Math.random() * 100;
    const yValue = Math.random() * 100;

    const gift = {
        name: senderName,
        message: description,
        picture: picture,
        x: xValue,
        y: yValue
    }

    try{
        await push(notebook, gift);
        await respond(`Submitted gift succesfully, go find it in: https://indieseal.github.io/Share-a-refrigerator/`);
    }
    catch(error){
        await respond(`
            Apparently, there was a Firebase error,
            I'd appreciate it if you could let me know :D. Error: ${error}
        `);
    }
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