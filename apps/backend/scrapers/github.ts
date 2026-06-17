import axios from "axios";
import { HttpsProxyAgent } from "https-proxy-agent";

const httpsAgent = process.env.PROXY_URL ? new HttpsProxyAgent(process.env.PROXY_URL) : undefined;

export async function scrapeGithub(username: string) {
    const opts: any = { url: `https://api.github.com/users/${username}/repos` };
    if (httpsAgent) opts.httpsAgent = httpsAgent;

    const userRepos = await axios.request(opts);
    return userRepos.data.map((x: any) => ({
        description: x.description,
        name: x.name,
        fullName: x.full_name,
        starCount: x.stargazers_count
    }));

}