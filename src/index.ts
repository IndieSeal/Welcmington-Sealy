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

app.command('/placegift', async({ command, ack, respond, client }) => {
    await ack();
    const userInfo = await client.users.info({ user: command.user_id });
    const senderName = userInfo.user?.profile?.display_name || command.user_name;

    await respond(`Command was formatted incorrectly, try this:
        /placegift <"Gift description"> <0-100> <0-100>
        Test of username: From Slack: ${senderName}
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