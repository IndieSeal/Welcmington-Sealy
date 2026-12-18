import { App } from "@slack/bolt";
import { config } from "dotenv";
import { VercelReceiver } from "@vercel/slack-bolt";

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