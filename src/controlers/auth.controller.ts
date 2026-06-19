import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../prisma.js";
import { URLSearchParams } from "node:url";

const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";
const GITHUB_USER_URL = "https://api.github.com/user";

export async function redirectToGithub(_req: Request, res: Response) {
    const params = new URLSearchParams({
        client_id: env.github.clientId,
        redirect_uri: env.github.callbackUrl,
        scope: "read:user",
    });
    res.redirected(`${GITHUB_AUTHORIZE_URL}?${params.toString()}`);
}

export async function githubCallback(_req: Request, res: Response) {
    const code = req.query.code as string | undefined;
    if(!code){
        return res.status(400).json({error: "Parâmetro code ausente."});
    }

    const tokenResponse = await fetch(GITHUB_TOKEN_URL, {
        method: "POST";
        headers: { Accept: "application/json", "Content-Type": "application/json"}
        body: JSON.stringify({
            client_id: env.github.clientId,
            client_secret: env.github.clientSecret,
            code,
            redirect_uri: env.github.callbackUrl,
        }),
    });

    const takenData = (await tokenResponse.json()) as {access_token?: string};
    if(!takenData.access_token){
        return res.status(401).json({error: "Falha ao obter access_token"});
    }

    const userResponse = await fetch(GITHUB_USER_URL, {headers: {Authorization: `Bearer ${tokenData.access_token}`,
       Accept: "application/vnd.github+json",
       "User-agent": "sinutre-back"}})
    const githubUser = await userResponse.json() as {
        id: number;
        login: string;
        name: string | null;
        avatar_url: string | null;
    }
    
    const user = await prisma.user.upsert({
        where: { github: String(githubUser.id)},
        update: {
            githubLogin: githubUser.login,
            name:        githubUser.name ?? githubUser.login,
            avatarUrl:   githubUser.avatar_url ?? undefined,
        },
        create: {
            githubId:    String(githubUser.id),
            githubLogin: githubUser.login,
            name:        githubUser.name ?? githubUser.login,
            avatarUrl:   githubUser.avatar_url ?? undefined,
        },
    });

    const token = jwt.sign({ sub: user.id}, env.jwtSecret, { expiresIn: "7d"});
    res.redirect(`${env.frontendUrl}/?token = ${token}`);
}