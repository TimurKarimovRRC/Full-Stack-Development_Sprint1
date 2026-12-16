import type { RequestHandler } from "express";
import type { NewQuest, Quest } from "../../../types/quest.js";
import { questService } from "../services/questService.js";

type AuthenticatedLocals = { userId: string };
type AuthenticatedHandler<Params, ResponseBody> = RequestHandler<
    Params,
    ResponseBody,
    unknown,
    never,
    AuthenticatedLocals
>;

export const listQuests: RequestHandler<
    never,
    Quest[]
> = async (_request, response) => {
    const quests = await questService.getAll();
    response.status(200).json(quests);
};

export const listFavoriteQuests: AuthenticatedHandler<
    never,
    Quest[]
> = async (_request, response) => {
    const quests = await questService.getFavorites(response.locals.userId);
    response.status(200).json(quests);
};

export const addFavoriteQuest: AuthenticatedHandler<
    { id: string },
    Quest | { error: string }
> = async (request, response) => {
    const quest = await questService.addFavorite(
        response.locals.userId,
        Number(request.params.id),
    );

    if (!quest) {
        response.status(404).json({ error: "Quest not found." });
        return;
    }

    response.status(200).json(quest);
};

export const removeFavoriteQuest: AuthenticatedHandler<
    { id: string },
    void
> = async (request, response) => {
    await questService.removeFavorite(
        response.locals.userId,
        Number(request.params.id),
    );
    response.status(204).end();
};

export const submitQuest: RequestHandler<
    never,
    Quest,
    NewQuest
> = async (request, response) => {
    const quest = await questService.create(request.body);
    response.status(201).json(quest);
};

export const changeQuestReward: RequestHandler<
    { id: string },
    Quest | { error: string },
    { reward: string }
> = async (request, response) => {
    const updatedQuest = await questService.updateReward(
        Number(request.params.id),
        request.body.reward,
    );

    if (!updatedQuest) {
        response.status(404).json({ error: "Quest not found." });
        return;
    }

    response.status(200).json(updatedQuest);
};

export const removeQuest: RequestHandler<
    { id: string },
    void | { error: string }
> = async (request, response) => {
    const wasDeleted = await questService.delete(Number(request.params.id));

    if (!wasDeleted) {
        response.status(404).json({ error: "Quest not found." });
        return;
    }

    response.status(204).end();
};
