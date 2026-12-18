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

app.message('aur', async({ message, say }) => {
    if(message.subtype === undefined || message.subtype === 'thread_broadcast' || message.subtype === 'file_share'){
        await say(`Aur aur aur!! I'm a seal too :sealparrot:`);
    }
});

app.event("member_joined_channel", async({ event, say }) => {
    if(event.channel !== process.env.CHANNEL_ID) return;

    await say(`<@${event.user}> just fell from that plane and landed in my water cove, awesome!`);
});

export default { fetch: receiver.fetch };